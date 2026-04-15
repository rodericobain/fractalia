import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';

export enum TemplateChannel {
  EMAIL = 'email',
  WHATSAPP = 'whatsapp'
}

export enum TemplateStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DRAFT = 'draft'
}

@Entity('templates')
@Index('IDX_template_name_version', ['name', 'version'], { unique: true })
export class TemplateEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'enum', enum: TemplateChannel })
  channel!: TemplateChannel;

  @Column({ type: 'varchar', length: 120 })
  role!: string;

  @Column({ type: 'varchar', length: 120 })
  objective!: string;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ type: 'enum', enum: TemplateStatus, default: TemplateStatus.DRAFT })
  status!: TemplateStatus;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'jsonb', default: {} })
  variables!: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  preview?: string;
}
