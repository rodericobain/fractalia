import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateEntity, TemplateStatus } from '../../database/entities';
import { CreateTemplateDto } from './dto/create-template.dto';

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(TemplateEntity)
    private readonly templateRepository: Repository<TemplateEntity>
  ) {}

  list(): Promise<TemplateEntity[]> {
    return this.templateRepository.find({ order: { createdAt: 'DESC' } });
  }

  async create(dto: CreateTemplateDto): Promise<TemplateEntity> {
    const entity = this.templateRepository.create({
      ...dto,
      status: dto.status ?? TemplateStatus.DRAFT,
      version: dto.version ?? 1,
      variables: dto.variables ?? {}
    });

    return this.templateRepository.save(entity);
  }

  async update(id: string, dto: Partial<CreateTemplateDto>): Promise<TemplateEntity> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException('Plantilla no encontrada');
    }

    Object.assign(template, dto);
    return this.templateRepository.save(template);
  }

  async setStatus(id: string, status: TemplateStatus): Promise<TemplateEntity> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) throw new NotFoundException('Plantilla no encontrada');
    template.status = status;
    return this.templateRepository.save(template);
  }
}
