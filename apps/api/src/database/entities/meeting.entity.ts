import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { ContactEntity } from './contact.entity';
import { OrganizationEntity } from './organization.entity';
import { ConversationEntity } from './conversation.entity';

export enum MeetingStatus {
  PROPOSED = 'proposed',
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show'
}

@Entity('meetings')
export class MeetingEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  contactId!: string;

  @ManyToOne(() => ContactEntity, (contact) => contact.meetings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contactId' })
  contact!: ContactEntity;

  @Column({ type: 'uuid', nullable: true })
  organizationId?: string;

  @ManyToOne(() => OrganizationEntity, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'organizationId' })
  organization?: OrganizationEntity;

  @Column({ type: 'uuid', nullable: true })
  conversationId?: string;

  @ManyToOne(() => ConversationEntity, (conversation) => conversation.meetings, {
    onDelete: 'SET NULL'
  })
  @JoinColumn({ name: 'conversationId' })
  conversation?: ConversationEntity;

  @Column({ type: 'enum', enum: MeetingStatus, default: MeetingStatus.PROPOSED })
  status!: MeetingStatus;

  @Column({ type: 'int', default: 0 })
  rescheduleCount!: number;

  @Column({ type: 'timestamptz' })
  startAt!: Date;

  @Column({ type: 'timestamptz' })
  endAt!: Date;

  @Column({ type: 'varchar', length: 80, default: 'America/Santiago' })
  timezone!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  googleEventId?: string;

  @Column({ type: 'varchar', length: 240, nullable: true })
  googleMeetLink?: string;

  @Column({ type: 'text', nullable: true })
  cancelReason?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
