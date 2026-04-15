import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAuditEventDto {
  @IsString()
  @MaxLength(120)
  eventType!: string;

  @IsString()
  @MaxLength(120)
  aggregateType!: string;

  @IsString()
  @MaxLength(120)
  aggregateId!: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  actorType?: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  actorId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  correlationId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  causationId?: string;

  @IsObject()
  payload!: Record<string, unknown>;
}
