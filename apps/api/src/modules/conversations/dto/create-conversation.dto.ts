import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { CommunicationChannel, ConversationStatus } from '../../../database/entities';

export class CreateConversationDto {
  @IsString()
  contactId!: string;

  @IsString()
  @IsOptional()
  organizationId?: string;

  @IsString()
  @IsOptional()
  campaignId?: string;

  @IsEnum(ConversationStatus)
  @IsOptional()
  status?: ConversationStatus;

  @IsString()
  @IsOptional()
  detectedIntent?: string;

  @IsString()
  @IsOptional()
  detectedObjection?: string;

  @IsString()
  @IsOptional()
  sentiment?: string;

  @IsEnum(CommunicationChannel)
  @IsOptional()
  preferredChannel?: CommunicationChannel;

  @IsString()
  @IsOptional()
  nextBestAction?: string;

  @IsBoolean()
  @IsOptional()
  escalatedToHuman?: boolean;
}
