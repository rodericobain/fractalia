import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { ConversationEntity } from './conversation.entity';
import { CommunicationChannel } from './contact.entity';

export enum MessageDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound'
}

export enum MessageStatus {
  QUEUED = 'queued',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  RECEIVED = 'received'
}

@Entity('messages')
@Index('IDX_messages_provider_message_id', ['providerMessageId'])
@Index('IDX_messages_correlation_id', ['correlationId'])
export class MessageEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  conversationId!: string;

  @ManyToOne(() => ConversationEntity, (conversation) => conversation.messages, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'conversationId' })
  conversation!: ConversationEntity;

  @Column({ type: 'enum', enum: MessageDirection })
  direction!: MessageDirection;

  @Column({ type: 'enum', enum: CommunicationChannel })
  channel!: CommunicationChannel;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  providerMessageId?: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  correlationId?: string;

  @Column({ type: 'enum', enum: MessageStatus, default: MessageStatus.QUEUED })
  status!: MessageStatus;

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, unknown>;

  @Column({ type: 'timestamptz', nullable: true })
  sentAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  receivedAt?: Date;
}
