import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromptEntity, PromptStatus } from '../../database/entities';
import { CreatePromptDto } from './dto/create-prompt.dto';

@Injectable()
export class PromptsService {
  constructor(
    @InjectRepository(PromptEntity)
    private readonly promptRepository: Repository<PromptEntity>
  ) {}

  list() {
    return this.promptRepository.find({ order: { name: 'ASC', version: 'DESC' } });
  }

  create(dto: CreatePromptDto) {
    return this.promptRepository.save(
      this.promptRepository.create({
        ...dto,
        version: dto.version ?? 1,
        status: dto.status ?? PromptStatus.ACTIVE
      })
    );
  }

  async activate(id: string) {
    const prompt = await this.promptRepository.findOne({ where: { id } });
    if (!prompt) throw new NotFoundException('Prompt no encontrado');
    prompt.status = PromptStatus.ACTIVE;
    return this.promptRepository.save(prompt);
  }
}
