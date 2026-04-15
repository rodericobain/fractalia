import { IsArray, IsEnum, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { KnowledgeDocumentStatus } from '../../../database/entities';

export class CreateKnowledgeDocumentDto {
  @IsString()
  @MaxLength(180)
  title!: string;

  @IsString()
  content!: string;

  @IsEnum(KnowledgeDocumentStatus)
  @IsOptional()
  status?: KnowledgeDocumentStatus;

  @IsString()
  @IsOptional()
  sourceType?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
