import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly registry: Registry;
  private readonly httpRequestsCounter: Counter<string>;
  private readonly agentDurationHistogram: Histogram<string>;

  constructor() {
    this.registry = new Registry();
    collectDefaultMetrics({ register: this.registry });

    this.httpRequestsCounter = new Counter({
      name: 'fractal_http_requests_total',
      help: 'Total de requests HTTP por ruta',
      labelNames: ['method', 'path', 'status'],
      registers: [this.registry]
    });

    this.agentDurationHistogram = new Histogram({
      name: 'fractal_agent_run_duration_ms',
      help: 'Duración de ejecución de subagentes',
      labelNames: ['agent', 'status'],
      buckets: [25, 50, 100, 250, 500, 1000, 2000, 5000, 10000],
      registers: [this.registry]
    });
  }

  incrementHttp(method: string, path: string, status: string): void {
    this.httpRequestsCounter.inc({ method, path, status });
  }

  observeAgentDuration(agent: string, status: string, durationMs: number): void {
    this.agentDurationHistogram.observe({ agent, status }, durationMs);
  }

  async metrics(): Promise<string> {
    return this.registry.metrics();
  }

  contentType(): string {
    return this.registry.contentType;
  }
}
