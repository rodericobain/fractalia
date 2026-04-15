import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { CampaignStatus, TemplateChannel } from '../../../database/entities';

class CampaignStepInputDto {
  @IsInt()
  @Min(1)
  stepOrder!: number;

  @IsEnum(TemplateChannel)
  channel!: TemplateChannel;

  @IsString()
  @IsOptional()
  templateId?: string;

  @IsInt()
  @Min(0)
  delayHours!: number;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}

export class CreateCampaignDto {
  @IsString()
  @MaxLength(150)
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  segmentCriteria!: Record<string, unknown>;

  @IsEnum(CampaignStatus)
  @IsOptional()
  status?: CampaignStatus;

  @IsInt()
  @Min(1)
  dailyLimit!: number;

  @IsObject()
  @IsOptional()
  retryPolicy?: Record<string, unknown>;

  @IsString()
  @IsOptional()
  startsAt?: string;

  @IsString()
  @IsOptional()
  endsAt?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CampaignStepInputDto)
  steps!: CampaignStepInputDto[];
}
