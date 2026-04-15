import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CommunicationChannel,
  ConversationEntity,
  ConversationStatus,
  MessageDirection,
  MessageEntity,
  MessageStatus
} from '../../database/entities';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>
  ) {}

  list() {
    return this.conversationRepository.find({
      relations: {
        contact: true,
        organization: true,
        messages: true
      },
      order: {
        updatedAt: 'DESC',
        messages: { createdAt: 'ASC' }
      }
    });
  }

  async getById(id: string) {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: {
        contact: true,
        organization: true,
        messages: true
      }
    });

    if (!conversation) throw new NotFoundException('Conversación no encontrada');
    return conversation;
  }

  async create(dto: CreateConversationDto) {
    const conversation = this.conversationRepository.create({
      ...dto,
      status: dto.status ?? ConversationStatus.OPEN,
      preferredChannel: dto.preferredChannel ?? CommunicationChannel.EMAIL
    });

    return this.conversationRepository.save(conversation);
  }

  async createMessage(dto: CreateMessageDto) {
    const conversation = await this.conversationRepository.findOne({ where: { id: dto.conversationId } });
    if (!conversation) throw new NotFoundException('Conversación no encontrada');

    const message = this.messageRepository.create({
      ...dto,
      status: dto.status ?? (dto.direction === MessageDirection.INBOUND ? MessageStatus.RECEIVED : MessageStatus.SENT),
      metadata: dto.metadata ?? {},
      sentAt: dto.direction === MessageDirection.OUTBOUND ? new Date() : undefined,
      receivedAt: dto.direction === MessageDirection.INBOUND ? new Date() : undefined
    });

    const saved = await this.messageRepository.save(message);

    conversation.lastMessageAt = new Date();
    conversation.updatedAt = new Date();
    await this.conversationRepository.save(conversation);

    return saved;
  }
}
