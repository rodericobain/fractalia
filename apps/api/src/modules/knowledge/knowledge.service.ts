import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  KnowledgeChunkEntity,
  KnowledgeDocumentEntity,
  KnowledgeDocumentStatus
} from '../../database/entities';
import { CreateKnowledgeDocumentDto } from './dto/create-knowledge-document.dto';
import { QdrantService } from './qdrant.service';

@Injectable()
export class KnowledgeService {
  constructor(
    @InjectRepository(KnowledgeDocumentEntity)
    private readonly documentRepository: Repository<KnowledgeDocumentEntity>,
    @InjectRepository(KnowledgeChunkEntity)
    private readonly chunkRepository: Repository<KnowledgeChunkEntity>,
    private readonly qdrantService: QdrantService
  ) {}

  listDocuments() {
    return this.documentRepository.find({ order: { updatedAt: 'DESC' } });
  }

  async createDocument(dto: CreateKnowledgeDocumentDto) {
    const document = await this.documentRepository.save(
      this.documentRepository.create({
        title: dto.title,
        content: dto.content,
        sourceType: dto.sourceType ?? 'manual',
        status: dto.status ?? KnowledgeDocumentStatus.DRAFT,
        tags: dto.tags ?? [],
        metadata: dto.metadata ?? {}
      })
    );

    const chunks = this.splitIntoChunks(dto.content, 600);
    const savedChunks = await this.chunkRepository.save(
      chunks.map((content, index) =>
        this.chunkRepository.create({
          documentId: document.id,
          chunkIndex: index,
          content,
          embedding: {},
          metadata: { source: 'seed-chunking' }
        })
      )
    );

    await Promise.all(
      savedChunks.map((chunk) =>
        this.qdrantService.upsertChunk(chunk.id, chunk.content, {
          documentId: chunk.documentId,
          chunkIndex: chunk.chunkIndex
        })
      )
    );

    return this.documentRepository.findOne({ where: { id: document.id }, relations: { chunks: true } });
  }

  private splitIntoChunks(content: string, chunkLength: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < content.length; i += chunkLength) {
      chunks.push(content.slice(i, i + chunkLength));
    }
    return chunks.length ? chunks : [content];
  }
}
