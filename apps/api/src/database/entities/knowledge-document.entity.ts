import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { KnowledgeChunkEntity } from './knowledge-chunk.entity';

export enum KnowledgeDocumentStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived'
}

@Entity('knowledge_documents')
export class KnowledgeDocumentEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'varchar', length: 180 })
  title!: string;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ type: 'enum', enum: KnowledgeDocumentStatus, default: KnowledgeDocumentStatus.DRAFT })
  status!: KnowledgeDocumentStatus;

  @Column({ type: 'varchar', length: 100, default: 'manual' })
  sourceType!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'text', array: true, default: '{}' })
  tags!: string[];

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, unknown>;

  @OneToMany(() => KnowledgeChunkEntity, (chunk) => chunk.document)
  chunks!: KnowledgeChunkEntity[];
}
