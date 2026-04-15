import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PromptStatus, TemplateChannel } from '../../../database/entities';

export class CreatePromptDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number;

  @IsEnum(TemplateChannel)
  channel!: TemplateChannel;

  @IsString()
  @MaxLength(120)
  targetRole!: string;

  @IsString()
  @MaxLength(160)
  objective!: string;

  @IsString()
  text!: string;

  @IsEnum(PromptStatus)
  @IsOptional()
  status?: PromptStatus;
}
