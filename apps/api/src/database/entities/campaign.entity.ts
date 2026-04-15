import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { CampaignStepEntity } from './campaign-step.entity';
import { ConversationEntity } from './conversation.entity';

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed'
}

@Entity('campaigns')
export class CampaignEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'jsonb', default: {} })
  segmentCriteria!: Record<string, unknown>;

  @Column({ type: 'enum', enum: CampaignStatus, default: CampaignStatus.DRAFT })
  status!: CampaignStatus;

  @Column({ type: 'int', default: 100 })
  dailyLimit!: number;

  @Column({ type: 'jsonb', default: { retries: 3, backoffSeconds: 60 } })
  retryPolicy!: Record<string, unknown>;

  @Column({ type: 'timestamptz', nullable: true })
  startsAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endsAt?: Date;

  @OneToMany(() => CampaignStepEntity, (step) => step.campaign)
  steps!: CampaignStepEntity[];

  @OneToMany(() => ConversationEntity, (conversation) => conversation.campaign)
  conversations!: ConversationEntity[];
}
