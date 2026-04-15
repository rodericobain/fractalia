import 'dotenv/config';
import express from 'express';
import { Job, QueueEvents, Worker } from 'bullmq';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';
import { AGENT_NAMES, AgentJobPayload, AgentName } from './contracts/agent-contracts';
import { agentHandlers } from './agents/handlers';
import { validateAgentPayload } from './contracts/agent-io-contracts';

const redis = new Redis({
  host: process.env.REDIS_HOST ?? 'localhost',
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: null
});

const pool = new Pool({
  host: process.env.POSTGRES_HOST ?? 'localhost',
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  user: process.env.POSTGRES_USER ?? 'fractal',
  password: process.env.POSTGRES_PASSWORD ?? 'fractal_password',
  database: process.env.POSTGRES_DB ?? 'fractal_sales_ops'
});

const registry = new Registry();
collectDefaultMetrics({ register: registry });

const jobsCounter = new Counter({
  name: 'fractal_worker_jobs_total',
  help: 'Total de jobs procesados por subagente',
  labelNames: ['agent', 'status'],
  registers: [registry]
});

const jobsDuration = new Histogram({
  name: 'fractal_worker_job_duration_ms',
  help: 'Duración por job de subagente',
  labelNames: ['agent', 'status'],
  buckets: [25, 50, 100, 250, 500, 1000, 2000, 5000, 10000],
  registers: [registry]
});

const log = (entry: Record<string, unknown>) => {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      service: 'worker',
      ...entry
    })
  );
};

const upsertAgentRunStarted = async (
  payload: AgentJobPayload,
  queueName: string,
  jobId: string
): Promise<void> => {
  await pool.query(
    `
      INSERT INTO agent_runs (id, "agentName", "queueName", "jobId", "idempotencyKey", status, input, output, "durationMs", "startedAt", "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), $1, $2, $3, $4, 'started', $5::jsonb, '{}'::jsonb, 0, now(), now(), now())
      ON CONFLICT ("idempotencyKey") DO UPDATE SET "updatedAt" = now();
    `,
    [payload.agentName, queueName, jobId, payload.idempotencyKey, JSON.stringify(payload.payload)]
  );
};

const setAgentRunResult = async (
  payload: AgentJobPayload,
  status: 'success' | 'failed' | 'retrying',
  output: Record<string, unknown>,
  startedAt: number,
  error?: string
): Promise<void> => {
  const durationMs = Date.now() - startedAt;

  await pool.query(
    `
      UPDATE agent_runs
      SET status = $2,
          output = $3::jsonb,
          error = $4,
          "durationMs" = $5,
          "finishedAt" = now(),
          "updatedAt" = now()
      WHERE "idempotencyKey" = $1;
    `,
    [payload.idempotencyKey, status, JSON.stringify(output), error ?? null, durationMs]
  );

  await pool.query(
    `
      INSERT INTO audit_events (id, "eventType", "aggregateType", "aggregateId", "actorType", payload, "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), $1, 'agent_run', $2, 'system', $3::jsonb, now(), now());
    `,
    [
      status === 'success' ? 'agent.completed' : 'agent.failed',
      payload.idempotencyKey,
      JSON.stringify({
        agentName: payload.agentName,
        status,
        durationMs,
        error
      })
    ]
  );
};

const isAlreadyCompleted = async (idempotencyKey: string): Promise<boolean> => {
  const result = await pool.query(
    `SELECT status FROM agent_runs WHERE "idempotencyKey" = $1 LIMIT 1`,
    [idempotencyKey]
  );

  return result.rows[0]?.status === 'success';
};

const buildWorker = (agentName: AgentName): Worker => {
  const queueName = `agent-${agentName}`;
  const handler = agentHandlers[agentName];

  const worker = new Worker(
    queueName,
    async (job: Job) => {
      const startedAt = Date.now();
      const payload = job.data as AgentJobPayload;

      await upsertAgentRunStarted(payload, queueName, String(job.id ?? Date.now()));

      const missingFields = validateAgentPayload(agentName, payload.payload);
      if (missingFields.length > 0) {
        const error = `Payload inválido para ${agentName}. Faltan: ${missingFields.join(', ')}`;
        await setAgentRunResult(payload, 'failed', {}, startedAt, error);
        throw new Error(error);
      }

      if (await isAlreadyCompleted(payload.idempotencyKey)) {
        log({ level: 'info', message: 'agent_idempotent_skip', agentName, idempotencyKey: payload.idempotencyKey });
        jobsCounter.inc({ agent: agentName, status: 'success' });
        jobsDuration.observe({ agent: agentName, status: 'success' }, Date.now() - startedAt);
        return { skipped: true };
      }

      try {
        const result = await handler(payload.payload);
        await setAgentRunResult(payload, 'success', result, startedAt);
        jobsCounter.inc({ agent: agentName, status: 'success' });
        jobsDuration.observe({ agent: agentName, status: 'success' }, Date.now() - startedAt);
        return result;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        await setAgentRunResult(payload, 'failed', {}, startedAt, message);
        jobsCounter.inc({ agent: agentName, status: 'failed' });
        jobsDuration.observe({ agent: agentName, status: 'failed' }, Date.now() - startedAt);
        throw error;
      }
    },
    {
      connection: redis,
      concurrency: 5
    }
  );

  const events = new QueueEvents(queueName, { connection: redis });
  events.on('failed', ({ jobId, failedReason }) => {
    log({ level: 'error', message: 'agent_job_failed', queueName, agentName, jobId, failedReason });
  });

  worker.on('completed', (job) => {
    log({ level: 'info', message: 'agent_job_completed', queueName, agentName, jobId: job.id });
  });

  worker.on('error', (error) => {
    log({ level: 'error', message: 'worker_error', queueName, agentName, error: error.message });
  });

  return worker;
};

AGENT_NAMES.forEach((agentName) => {
  buildWorker(agentName);
  log({ level: 'info', message: 'worker_started', queueName: `agent-${agentName}`, agentName });
});

const app = express();

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    const pong = await redis.ping();
    res.json({ status: 'ok', redis: pong === 'PONG' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error instanceof Error ? error.message : 'unknown' });
  }
});

app.get('/metrics', async (_req, res) => {
  res.setHeader('Content-Type', registry.contentType);
  res.send(await registry.metrics());
});

const port = 3002;
app.listen(port, () => {
  log({ level: 'info', message: 'worker_http_started', port });
});
