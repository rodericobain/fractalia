import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KnowledgeChunkEntity, KnowledgeDocumentEntity } from '../../database/entities';
import { KnowledgeController } from './knowledge.controller';
import { KnowledgeService } from './knowledge.service';
import { QdrantService } from './qdrant.service';

@Module({
  imports: [TypeOrmModule.forFeature([KnowledgeDocumentEntity, KnowledgeChunkEntity])],
  providers: [KnowledgeService, QdrantService],
  controllers: [KnowledgeController],
  exports: [KnowledgeService]
})
export class KnowledgeModule {}
