import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';
import { AGENT_NAMES } from '../agents.constants';

export class TriggerAgentDto {
  @IsIn(AGENT_NAMES)
  agentName!: (typeof AGENT_NAMES)[number];

  @IsString()
  idempotencyKey!: string;

  @IsObject()
  payload!: Record<string, unknown>;

  @IsString()
  @IsOptional()
  queueName?: string;
}
