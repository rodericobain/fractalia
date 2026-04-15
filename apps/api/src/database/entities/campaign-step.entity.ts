import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { CampaignEntity } from './campaign.entity';
import { TemplateEntity, TemplateChannel } from './template.entity';

@Entity('campaign_steps')
export class CampaignStepEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  campaignId!: string;

  @ManyToOne(() => CampaignEntity, (campaign) => campaign.steps, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaignId' })
  campaign!: CampaignEntity;

  @Column({ type: 'int' })
  stepOrder!: number;

  @Column({ type: 'enum', enum: TemplateChannel })
  channel!: TemplateChannel;

  @Column({ type: 'uuid', nullable: true })
  templateId?: string;

  @ManyToOne(() => TemplateEntity, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'templateId' })
  template?: TemplateEntity;

  @Column({ type: 'int', default: 0 })
  delayHours!: number;

  @Column({ type: 'boolean', default: true })
  active!: boolean;

  @Column({ type: 'jsonb', default: {} })
  metrics!: Record<string, unknown>;
}
