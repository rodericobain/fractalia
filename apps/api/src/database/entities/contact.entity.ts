import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { OrganizationEntity } from './organization.entity';
import { LeadScoreEntity } from './lead-score.entity';
import { ConversationEntity } from './conversation.entity';
import { MeetingEntity } from './meeting.entity';

export enum LeadStatus {
  IMPORTED = 'imported',
  VALIDATED = 'validated',
  ENRICHED = 'enriched',
  CONTACTED = 'contacted',
  REPLIED = 'replied',
  QUALIFIED = 'qualified',
  MEETING_SCHEDULED = 'meeting_scheduled',
  HANDOFF = 'handoff',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost'
}

export enum CommunicationChannel {
  EMAIL = 'email',
  WHATSAPP = 'whatsapp'
}

@Entity('contacts')
@Index('IDX_contacts_email', ['email'])
@Index('IDX_contacts_phone', ['normalizedPhone'])
export class ContactEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 120 })
  firstName!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  lastName?: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  role?: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  email?: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  phone?: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  normalizedPhone?: string;

  @Column({ type: 'varchar', length: 80, default: 'import' })
  source!: string;

  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.IMPORTED
  })
  leadStatus!: LeadStatus;

  @Column({
    type: 'enum',
    enum: CommunicationChannel,
    default: CommunicationChannel.EMAIL
  })
  preferredChannel!: CommunicationChannel;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  score!: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastContactedAt?: Date;

  @Column({ type: 'text', array: true, default: '{}' })
  tags!: string[];

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, unknown>;

  @Column({ type: 'uuid', nullable: true })
  organizationId?: string;

  @ManyToOne(() => OrganizationEntity, (organization) => organization.contacts, {
    onDelete: 'SET NULL'
  })
  @JoinColumn({ name: 'organizationId' })
  organization?: OrganizationEntity;

  @OneToMany(() => LeadScoreEntity, (leadScore) => leadScore.contact)
  leadScores!: LeadScoreEntity[];

  @OneToMany(() => ConversationEntity, (conversation) => conversation.contact)
  conversations!: ConversationEntity[];

  @OneToMany(() => MeetingEntity, (meeting) => meeting.contact)
  meetings!: MeetingEntity[];
}
