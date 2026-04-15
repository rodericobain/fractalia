import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';

export enum AgentRunStatus {
  STARTED = 'started',
  SUCCESS = 'success',
  FAILED = 'failed',
  RETRYING = 'retrying'
}

@Entity('agent_runs')
@Index('IDX_agent_runs_idempotency', ['idempotencyKey'], { unique: true })
export class AgentRunEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 120 })
  agentName!: string;

  @Column({ type: 'varchar', length: 120 })
  queueName!: string;

  @Column({ type: 'varchar', length: 120 })
  jobId!: string;

  @Column({ type: 'varchar', length: 180 })
  idempotencyKey!: string;

  @Column({ type: 'enum', enum: AgentRunStatus, default: AgentRunStatus.STARTED })
  status!: AgentRunStatus;

  @Column({ type: 'jsonb', default: {} })
  input!: Record<string, unknown>;

  @Column({ type: 'jsonb', default: {} })
  output!: Record<string, unknown>;

  @Column({ type: 'int', default: 0 })
  durationMs!: number;

  @Column({ type: 'text', nullable: true })
  error?: string;

  @Column({ type: 'timestamptz' })
  startedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt?: Date;
}
