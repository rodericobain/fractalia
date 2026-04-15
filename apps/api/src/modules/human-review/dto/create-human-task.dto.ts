import { IsEnum, IsInt, IsObject, IsOptional, IsString, Max, Min } from 'class-validator';
import { HumanTaskStatus } from '../../../database/entities';

export class CreateHumanTaskDto {
  @IsString()
  type!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  priority?: number;

  @IsString()
  @IsOptional()
  conversationId?: string;

  @IsString()
  @IsOptional()
  contactId?: string;

  @IsString()
  @IsOptional()
  assignee?: string;

  @IsEnum(HumanTaskStatus)
  @IsOptional()
  status?: HumanTaskStatus;

  @IsObject()
  payload!: Record<string, unknown>;

  @IsString()
  @IsOptional()
  dueAt?: string;
}
