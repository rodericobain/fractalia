import { IsEnum } from 'class-validator';
import { LeadStatus } from '../../../database/entities';

export class UpdateLeadStatusDto {
  @IsEnum(LeadStatus)
  leadStatus!: LeadStatus;
}
