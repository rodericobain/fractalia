import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntityWithTimestamps } from './base.entity';
import { KnowledgeDocumentEntity } from './knowledge-document.entity';

@Entity('knowledge_chunks')
export class KnowledgeChunkEntity extends BaseEntityWithTimestamps {
  @Column({ type: 'uuid' })
  documentId!: string;

  @ManyToOne(() => KnowledgeDocumentEntity, (document) => document.chunks, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'documentId' })
  document!: KnowledgeDocumentEntity;

  @Column({ type: 'int' })
  chunkIndex!: number;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'jsonb', default: {} })
  embedding!: Record<string, unknown>;

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, unknown>;
}
