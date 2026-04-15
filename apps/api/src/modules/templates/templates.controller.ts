import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TemplateStatus } from '../../database/entities';
import { CreateTemplateDto } from './dto/create-template.dto';
import { TemplatesService } from './templates.service';

@Controller('templates')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @Roles('admin', 'manager', 'agent')
  list() {
    return this.templatesService.list();
  }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: CreateTemplateDto) {
    return this.templatesService.create(dto);
  }

  @Patch(':id')
  @Roles('admin', 'manager')
  update(@Param('id') id: string, @Body() dto: Partial<CreateTemplateDto>) {
    return this.templatesService.update(id, dto);
  }

  @Patch(':id/status/:status')
  @Roles('admin', 'manager')
  updateStatus(
    @Param('id') id: string,
    @Param('status') status: TemplateStatus
  ) {
    return this.templatesService.setStatus(id, status);
  }
}
