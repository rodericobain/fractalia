import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HumanTaskEntity, HumanTaskStatus } from '../../database/entities';
import { CreateHumanTaskDto } from './dto/create-human-task.dto';

@Injectable()
export class HumanReviewService {
  constructor(
    @InjectRepository(HumanTaskEntity)
    private readonly taskRepository: Repository<HumanTaskEntity>
  ) {}

  list() {
    return this.taskRepository.find({ order: { priority: 'DESC', createdAt: 'DESC' } });
  }

  create(dto: CreateHumanTaskDto) {
    const task = this.taskRepository.create({
      ...dto,
      priority: dto.priority ?? 3,
      status: dto.status ?? HumanTaskStatus.PENDING,
      dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined
    });

    return this.taskRepository.save(task);
  }

  async assign(id: string, assignee: string) {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Tarea humana no encontrada');

    task.assignee = assignee;
    task.status = HumanTaskStatus.ASSIGNED;
    return this.taskRepository.save(task);
  }

  async resolve(id: string, resolution: string, approved: boolean) {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Tarea humana no encontrada');

    task.resolution = resolution;
    task.status = approved ? HumanTaskStatus.APPROVED : HumanTaskStatus.REJECTED;
    task.resolvedAt = new Date();
    return this.taskRepository.save(task);
  }
}
