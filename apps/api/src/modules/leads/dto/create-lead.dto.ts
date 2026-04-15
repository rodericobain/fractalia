import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength
} from 'class-validator';
import { CommunicationChannel, LeadStatus } from '../../../database/entities';

export class CreateLeadDto {
  @IsString()
  @MaxLength(120)
  firstName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  lastName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  role?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsPhoneNumber('CL')
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  organizationName?: string;

  @IsString()
  @IsOptional()
  source?: string;

  @IsEnum(CommunicationChannel)
  @IsOptional()
  preferredChannel?: CommunicationChannel;

  @IsEnum(LeadStatus)
  @IsOptional()
  leadStatus?: LeadStatus;
}
