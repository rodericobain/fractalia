import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../../database/entities';
import { CreateOrganizationDto } from './dto/create-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private readonly organizationRepository: Repository<OrganizationEntity>
  ) {}

  list(): Promise<OrganizationEntity[]> {
    return this.organizationRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async getById(id: string): Promise<OrganizationEntity> {
    const organization = await this.organizationRepository.findOne({ where: { id } });
    if (!organization) {
      throw new NotFoundException('Organización no encontrada');
    }
    return organization;
  }

  async create(dto: CreateOrganizationDto): Promise<OrganizationEntity> {
    const organization = this.organizationRepository.create(dto);
    return this.organizationRepository.save(organization);
  }

  async update(id: string, dto: Partial<CreateOrganizationDto>): Promise<OrganizationEntity> {
    const organization = await this.getById(id);
    Object.assign(organization, dto);
    return this.organizationRepository.save(organization);
  }
}
