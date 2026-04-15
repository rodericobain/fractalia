import { IsEnum, IsInt, IsObject, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { TemplateChannel, TemplateStatus } from '../../../database/entities';

export class CreateTemplateDto {
  @IsString()
  @MaxLength(150)
  name!: string;

  @IsEnum(TemplateChannel)
  channel!: TemplateChannel;

  @IsString()
  @MaxLength(120)
  role!: string;

  @IsString()
  @MaxLength(120)
  objective!: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number;

  @IsEnum(TemplateStatus)
  @IsOptional()
  status?: TemplateStatus;

  @IsString()
  content!: string;

  @IsObject()
  @IsOptional()
  variables?: Record<string, unknown>;

  @IsString()
  @IsOptional()
  preview?: string;
}
