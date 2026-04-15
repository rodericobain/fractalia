import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min
} from 'class-validator';
import { OrganizationCommercialStatus } from '../../../database/entities';

export class CreateOrganizationDto {
  @IsString()
  @MaxLength(160)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  region?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  comuna?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  dependency?: string;

  @IsUrl()
  @IsOptional()
  website?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  estimatedSize?: number;

  @IsString()
  @IsOptional()
  observations?: string;

  @IsEnum(OrganizationCommercialStatus)
  @IsOptional()
  commercialStatus?: OrganizationCommercialStatus;
}
