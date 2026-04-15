import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateKnowledgeDocumentDto } from './dto/create-knowledge-document.dto';
import { KnowledgeService } from './knowledge.service';

@Controller('knowledge')
@UseGuards(JwtAuthGuard, RolesGuard)
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get('documents')
  @Roles('admin', 'manager', 'agent')
  listDocuments() {
    return this.knowledgeService.listDocuments();
  }

  @Post('documents')
  @Roles('admin', 'manager')
  createDocument(@Body() dto: CreateKnowledgeDocumentDto) {
    return this.knowledgeService.createDocument(dto);
  }
}
