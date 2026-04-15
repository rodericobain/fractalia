import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CampaignEntity, CampaignStatus, CampaignStepEntity } from '../../database/entities';
import { CreateCampaignDto } from './dto/create-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(CampaignEntity)
    private readonly campaignRepository: Repository<CampaignEntity>,
    @InjectRepository(CampaignStepEntity)
    private readonly stepRepository: Repository<CampaignStepEntity>
  ) {}

  list() {
    return this.campaignRepository.find({
      relations: { steps: true },
      order: { createdAt: 'DESC', steps: { stepOrder: 'ASC' } }
    });
  }

  async getById(id: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id },
      relations: { steps: true }
    });
    if (!campaign) throw new NotFoundException('Campaña no encontrada');
    return campaign;
  }

  async create(dto: CreateCampaignDto) {
    const campaign = await this.campaignRepository.save(
      this.campaignRepository.create({
        name: dto.name,
        description: dto.description,
        segmentCriteria: dto.segmentCriteria,
        status: dto.status ?? CampaignStatus.DRAFT,
        dailyLimit: dto.dailyLimit,
        retryPolicy: dto.retryPolicy ?? { retries: 3, backoffSeconds: 60 },
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined
      })
    );

    const steps = dto.steps.map((step) =>
      this.stepRepository.create({
        campaignId: campaign.id,
        stepOrder: step.stepOrder,
        channel: step.channel,
        templateId: step.templateId,
        delayHours: step.delayHours,
        active: step.active ?? true,
        metrics: {}
      })
    );

    await this.stepRepository.save(steps);
    return this.getById(campaign.id);
  }

  async updateStatus(id: string, status: CampaignStatus) {
    const campaign = await this.getById(id);
    campaign.status = status;
    return this.campaignRepository.save(campaign);
  }
}
