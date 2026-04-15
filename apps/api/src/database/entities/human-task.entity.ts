import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';

export enum HumanTaskStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DONE = 'done'
}

@Entity('human_tasks')
@Index('IDX_human_task_status_priority', ['status', 'priority'])
export class HumanTaskEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 120 })
  type!: string;

  @Column({ type: 'int', default: 3 })
  priority!: number;

  @Column({ type: 'uuid', nullable: true })
  conversationId?: string;

  @Column({ type: 'uuid', nullable: true })
  contactId?: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  assignee?: string;

  @Column({ type: 'enum', enum: HumanTaskStatus, default: HumanTaskStatus.PENDING })
  status!: HumanTaskStatus;

  @Column({ type: 'jsonb', default: {} })
  payload!: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  resolution?: string;

  @Column({ type: 'timestamptz', nullable: true })
  dueAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt?: Date;
}
