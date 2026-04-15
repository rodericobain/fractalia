import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { CommunicationChannel, MessageDirection, MessageStatus } from '../../../database/entities';

export class CreateMessageDto {
  @IsString()
  conversationId!: string;

  @IsEnum(MessageDirection)
  direction!: MessageDirection;

  @IsEnum(CommunicationChannel)
  channel!: CommunicationChannel;

  @IsString()
  content!: string;

  @IsString()
  @IsOptional()
  providerMessageId?: string;

  @IsString()
  @IsOptional()
  correlationId?: string;

  @IsEnum(MessageStatus)
  @IsOptional()
  status?: MessageStatus;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
