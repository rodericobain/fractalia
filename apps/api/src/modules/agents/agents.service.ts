import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job, Queue } from 'bullmq';
import Redis from 'ioredis';
import { Repository } from 'typeorm';
import { AgentRunEntity, AgentRunStatus } from '../../database/entities';
import { TriggerAgentDto } from './dto/trigger-agent.dto';
import { getMissingContractFields } from './agent-contracts';

@Injectable()
export class AgentsService {
  private readonly connection: Redis;
  private readonly queues = new Map<string, Queue>();

  constructor(
    @InjectRepository(AgentRunEntity)
    private readonly agentRunRepository: Repository<AgentRunEntity>
  ) {
    this.connection = new Redis({
      host: process.env.REDIS_HOST ?? 'localhost',
      port: Number(process.env.REDIS_PORT ?? 6379),
      maxRetriesPerRequest: null
    });
  }

  async trigger(dto: TriggerAgentDto): Promise<{ runId: string; jobId: string }> {
    const missingFields = getMissingContractFields(dto.agentName, dto.payload);
    if (missingFields.length > 0) {
      throw new BadRequestException(
        `Payload inválido para ${dto.agentName}. Faltan campos: ${missingFields.join(', ')}`
      );
    }

    const queueName = dto.queueName ?? `agent-${dto.agentName}`;
    const existing = await this.agentRunRepository.findOne({
      where: { idempotencyKey: dto.idempotencyKey }
    });

    if (existing) {
      return { runId: existing.id, jobId: existing.jobId };
    }

    const queue = this.getQueue(queueName);

    const job: Job = await queue.add(
      dto.agentName,
      {
        agentName: dto.agentName,
        payload: dto.payload,
        idempotencyKey: dto.idempotencyKey
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000
        },
        removeOnComplete: 1000,
        removeOnFail: 500
      }
    );

    const run = await this.agentRunRepository.save(
      this.agentRunRepository.create({
        agentName: dto.agentName,
        queueName,
        jobId: job.id?.toString() ?? `${Date.now()}`,
        idempotencyKey: dto.idempotencyKey,
        status: AgentRunStatus.STARTED,
        input: dto.payload,
        output: {},
        durationMs: 0,
        startedAt: new Date()
      })
    );

    return {
      runId: run.id,
      jobId: run.jobId
    };
  }

  listRuns() {
    return this.agentRunRepository.find({ order: { createdAt: 'DESC' }, take: 200 });
  }

  async markResult(
    idempotencyKey: string,
    status: AgentRunStatus,
    output: Record<string, unknown>,
    error?: string
  ): Promise<void> {
    const run = await this.agentRunRepository.findOne({ where: { idempotencyKey } });
    if (!run) return;

    run.status = status;
    run.output = output;
    run.error = error;
    run.finishedAt = new Date();
    run.durationMs = run.finishedAt.getTime() - run.startedAt.getTime();

    await this.agentRunRepository.save(run);
  }

  private getQueue(queueName: string): Queue {
    if (!this.queues.has(queueName)) {
      this.queues.set(
        queueName,
        new Queue(queueName, {
          connection: this.connection
        })
      );
    }

    return this.queues.get(queueName)!;
  }
}
