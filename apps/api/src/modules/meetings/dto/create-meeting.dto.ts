import { IsArray, IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { MeetingStatus } from '../../../database/entities';

export class CreateMeetingDto {
  @IsString()
  contactId!: string;

  @IsString()
  @IsOptional()
  organizationId?: string;

  @IsString()
  @IsOptional()
  conversationId?: string;

  @IsDateString()
  startAt!: string;

  @IsDateString()
  endAt!: string;

  @IsString()
  @IsOptional()
  timezone?: string;

  @IsArray()
  attendees!: string[];

  @IsString()
  summary!: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(MeetingStatus)
  @IsOptional()
  status?: MeetingStatus;
}
