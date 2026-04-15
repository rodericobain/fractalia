import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AgentRunEntity,
  AuditEventEntity,
  CampaignEntity,
  ContactEntity,
  ConversationEntity,
  MeetingEntity,
  MessageEntity
} from '../../database/entities';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditEventEntity)
    private readonly auditRepository: Repository<AuditEventEntity>,
    @InjectRepository(ContactEntity)
    private readonly contactRepository: Repository<ContactEntity>,
    @InjectRepository(CampaignEntity)
    private readonly campaignRepository: Repository<CampaignEntity>,
    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,
    @InjectRepository(MeetingEntity)
    private readonly meetingRepository: Repository<MeetingEntity>,
    @InjectRepository(AgentRunEntity)
    private readonly agentRunRepository: Repository<AgentRunEntity>
  ) {}

  async create(dto: CreateAuditEventDto): Promise<AuditEventEntity> {
    const event = this.auditRepository.create({
      ...dto,
      actorType: dto.actorType ?? 'system'
    });

    return this.auditRepository.save(event);
  }

  async list(limit = 200): Promise<AuditEventEntity[]> {
    return this.auditRepository.find({
      order: { createdAt: 'DESC' },
      take: limit
    });
  }

  async traceByLead(leadId: string) {
    const lead = await this.contactRepository.findOne({
      where: { id: leadId },
      relations: { organization: true }
    });

    const conversations = await this.conversationRepository.find({
      where: { contactId: leadId },
      order: { createdAt: 'ASC' }
    });

    const conversationIds = conversations.map((item) => item.id);
    const messages =
      conversationIds.length > 0
        ? await this.messageRepository
            .createQueryBuilder('message')
            .where('message.conversationId IN (:...conversationIds)', { conversationIds })
            .orderBy('message.createdAt', 'ASC')
            .getMany()
        : [];

    const meetings = await this.meetingRepository.find({
      where: { contactId: leadId },
      order: { startAt: 'ASC' }
    });

    const [auditEvents, agentRuns] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('audit')
        .where('audit.aggregateId = :leadId', { leadId })
        .orWhere(`audit.payload::text ILIKE :payloadNeedle`, {
          payloadNeedle: `%${leadId}%`
        })
        .orderBy('audit.createdAt', 'DESC')
        .limit(200)
        .getMany(),
      this.agentRunRepository
        .createQueryBuilder('run')
        .where(`run.input::text ILIKE :needle`, { needle: `%${leadId}%` })
        .orWhere(`run.output::text ILIKE :needle`, { needle: `%${leadId}%` })
        .orderBy('run.createdAt', 'DESC')
        .limit(200)
        .getMany()
    ]);

    return {
      lead,
      conversations,
      messages,
      meetings,
      auditEvents,
      agentRuns
    };
  }

  async traceByCampaign(campaignId: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: { steps: true }
    });

    const conversations = await this.conversationRepository.find({
      where: { campaignId },
      order: { createdAt: 'ASC' }
    });

    const conversationIds = conversations.map((item) => item.id);
    const messages =
      conversationIds.length > 0
        ? await this.messageRepository
            .createQueryBuilder('message')
            .where('message.conversationId IN (:...conversationIds)', { conversationIds })
            .orderBy('message.createdAt', 'ASC')
            .getMany()
        : [];

    const [auditEvents, agentRuns] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('audit')
        .where('audit.aggregateId = :campaignId', { campaignId })
        .orWhere(`audit.payload::text ILIKE :payloadNeedle`, {
          payloadNeedle: `%${campaignId}%`
        })
        .orderBy('audit.createdAt', 'DESC')
        .limit(200)
        .getMany(),
      this.agentRunRepository
        .createQueryBuilder('run')
        .where(`run.input::text ILIKE :needle`, { needle: `%${campaignId}%` })
        .orWhere(`run.output::text ILIKE :needle`, { needle: `%${campaignId}%` })
        .orderBy('run.createdAt', 'DESC')
        .limit(200)
        .getMany()
    ]);

    return {
      campaign,
      conversations,
      messages,
      auditEvents,
      agentRuns
    };
  }
}
