import { Column, Entity, Index } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { TemplateChannel } from './template.entity';

export enum PromptStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

@Entity('prompts')
@Index('IDX_prompt_name_version_channel', ['name', 'version', 'channel'], { unique: true })
export class PromptEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ type: 'enum', enum: TemplateChannel })
  channel!: TemplateChannel;

  @Column({ type: 'varchar', length: 120 })
  targetRole!: string;

  @Column({ type: 'varchar', length: 160 })
  objective!: string;

  @Column({ type: 'text' })
  text!: string;

  @Column({ type: 'enum', enum: PromptStatus, default: PromptStatus.ACTIVE })
  status!: PromptStatus;
}
