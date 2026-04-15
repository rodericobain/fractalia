import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';

@Entity('audit_events')
@Index('IDX_audit_events_aggregate', ['aggregateType', 'aggregateId'])
export class AuditEventEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 120 })
  eventType!: string;

  @Column({ type: 'varchar', length: 120 })
  aggregateType!: string;

  @Column({ type: 'varchar', length: 120 })
  aggregateId!: string;

  @Column({ type: 'varchar', length: 80, default: 'system' })
  actorType!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  actorId?: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  correlationId?: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  causationId?: string;

  @Column({ type: 'jsonb', default: {} })
  payload!: Record<string, unknown>;
}
