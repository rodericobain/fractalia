import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { ContactEntity, CommunicationChannel } from './contact.entity';
import { OrganizationEntity } from './organization.entity';
import { CampaignEntity } from './campaign.entity';
import { MessageEntity } from './message.entity';
import { MeetingEntity } from './meeting.entity';

export enum ConversationStatus {
  OPEN = 'open',
  WAITING_RESPONSE = 'waiting_response',
  QUALIFIED = 'qualified',
  ESCALATED = 'escalated',
  CLOSED = 'closed'
}

@Entity('conversations')
export class ConversationEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  contactId!: string;

  @ManyToOne(() => ContactEntity, (contact) => contact.conversations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contactId' })
  contact!: ContactEntity;

  @Column({ type: 'uuid', nullable: true })
  organizationId?: string;

  @ManyToOne(() => OrganizationEntity, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'organizationId' })
  organization?: OrganizationEntity;

  @Column({ type: 'uuid', nullable: true })
  campaignId?: string;

  @ManyToOne(() => CampaignEntity, (campaign) => campaign.conversations, {
    onDelete: 'SET NULL'
  })
  @JoinColumn({ name: 'campaignId' })
  campaign?: CampaignEntity;

  @Column({ type: 'enum', enum: ConversationStatus, default: ConversationStatus.OPEN })
  status!: ConversationStatus;

  @Column({ type: 'varchar', length: 120, nullable: true })
  detectedIntent?: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  detectedObjection?: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  sentiment?: string;

  @Column({
    type: 'enum',
    enum: CommunicationChannel,
    default: CommunicationChannel.EMAIL
  })
  preferredChannel!: CommunicationChannel;

  @Column({ type: 'text', nullable: true })
  nextBestAction?: string;

  @Column({ type: 'boolean', default: false })
  escalatedToHuman!: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  lastMessageAt?: Date;

  @OneToMany(() => MessageEntity, (message) => message.conversation)
  messages!: MessageEntity[];

  @OneToMany(() => MeetingEntity, (meeting) => meeting.conversation)
  meetings!: MeetingEntity[];
}
