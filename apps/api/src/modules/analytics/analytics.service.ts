import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AgentRunEntity,
  AgentRunStatus,
  AuditEventEntity,
  CampaignEntity,
  ContactEntity,
  ConversationEntity,
  HumanTaskEntity,
  HumanTaskStatus,
  LeadStatus,
  MeetingEntity,
  MeetingStatus,
  MessageEntity
} from '../../database/entities';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(AgentRunEntity)
    private readonly agentRunRepository: Repository<AgentRunEntity>,
    @InjectRepository(AuditEventEntity)
    private readonly auditEventRepository: Repository<AuditEventEntity>,
    @InjectRepository(ContactEntity)
    private readonly contactRepository: Repository<ContactEntity>,
    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,
    @InjectRepository(MeetingEntity)
    private readonly meetingRepository: Repository<MeetingEntity>,
    @InjectRepository(CampaignEntity)
    private readonly campaignRepository: Repository<CampaignEntity>,
    @InjectRepository(HumanTaskEntity)
    private readonly humanTaskRepository: Repository<HumanTaskEntity>
  ) {}

  async dashboard() {
    const [
      leadsImported,
      leadsContacted,
      leadsQualified,
      conversations,
      messages,
      meetingsScheduled,
      meetingsDone,
      campaigns,
      humanTasksPending
    ] = await Promise.all([
      this.contactRepository.count(),
      this.contactRepository.count({ where: { leadStatus: LeadStatus.CONTACTED } }),
      this.contactRepository.count({ where: { leadStatus: LeadStatus.QUALIFIED } }),
      this.conversationRepository.count(),
      this.messageRepository.count(),
      this.meetingRepository.count({ where: { status: MeetingStatus.SCHEDULED } }),
      this.meetingRepository.count({ where: { status: MeetingStatus.COMPLETED } }),
      this.campaignRepository.count(),
      this.humanTaskRepository.count({ where: { status: HumanTaskStatus.PENDING } })
    ]);

    const responseRate = leadsContacted > 0 ? Number(((conversations / leadsContacted) * 100).toFixed(2)) : 0;
    const meetingRate = leadsQualified > 0 ? Number(((meetingsScheduled / leadsQualified) * 100).toFixed(2)) : 0;

    return {
      leadsImported,
      leadsContacted,
      leadsQualified,
      conversations,
      messages,
      meetingsScheduled,
      meetingsDone,
      campaigns,
      humanTasksPending,
      responseRate,
      meetingRate
    };
  }

  async overview() {
    const dashboard = await this.dashboard();

    const [statusRows, channelRows, regionRows, latestAuditEvents, agentRows] = await Promise.all([
      this.contactRepository
        .createQueryBuilder('contact')
        .select('contact.leadStatus', 'status')
        .addSelect('COUNT(contact.id)', 'count')
        .groupBy('contact.leadStatus')
        .getRawMany<{ status: LeadStatus; count: string }>(),
      this.messageRepository
        .createQueryBuilder('message')
        .select('message.channel', 'channel')
        .addSelect(`SUM(CASE WHEN message.direction = 'outbound' THEN 1 ELSE 0 END)`, 'outbound')
        .addSelect(`SUM(CASE WHEN message.direction = 'inbound' THEN 1 ELSE 0 END)`, 'inbound')
        .groupBy('message.channel')
        .getRawMany<{ channel: string; outbound: string; inbound: string }>(),
      this.contactRepository
        .createQueryBuilder('contact')
        .leftJoin('contact.organization', 'organization')
        .select(`COALESCE(organization.region, 'Sin región')`, 'region')
        .addSelect('COUNT(contact.id)', 'count')
        .groupBy('organization.region')
        .orderBy('count', 'DESC')
        .limit(6)
        .getRawMany<{ region: string; count: string }>(),
      this.auditEventRepository.find({
        order: { createdAt: 'DESC' },
        take: 6
      }),
      this.agentRunRepository
        .createQueryBuilder('run')
        .select('run.agentName', 'agentName')
        .addSelect(
          `SUM(CASE WHEN run.status = '${AgentRunStatus.SUCCESS}' THEN 1 ELSE 0 END)`,
          'successes'
        )
        .addSelect(
          `SUM(CASE WHEN run.status = '${AgentRunStatus.FAILED}' THEN 1 ELSE 0 END)`,
          'failures'
        )
        .addSelect('COUNT(run.id)', 'total')
        .groupBy('run.agentName')
        .orderBy('run.agentName', 'ASC')
        .getRawMany<{ agentName: string; successes: string; failures: string; total: string }>()
    ]);

    const statusMap = new Map<LeadStatus, number>();
    statusRows.forEach((row) => {
      statusMap.set(row.status, Number(row.count));
    });

    const imported = dashboard.leadsImported;
    const validated =
      (statusMap.get(LeadStatus.VALIDATED) ?? 0) +
      (statusMap.get(LeadStatus.ENRICHED) ?? 0) +
      (statusMap.get(LeadStatus.CONTACTED) ?? 0) +
      (statusMap.get(LeadStatus.REPLIED) ?? 0) +
      (statusMap.get(LeadStatus.QUALIFIED) ?? 0) +
      (statusMap.get(LeadStatus.MEETING_SCHEDULED) ?? 0) +
      (statusMap.get(LeadStatus.HANDOFF) ?? 0) +
      (statusMap.get(LeadStatus.CLOSED_WON) ?? 0);
    const contacted =
      (statusMap.get(LeadStatus.CONTACTED) ?? 0) +
      (statusMap.get(LeadStatus.REPLIED) ?? 0) +
      (statusMap.get(LeadStatus.QUALIFIED) ?? 0) +
      (statusMap.get(LeadStatus.MEETING_SCHEDULED) ?? 0) +
      (statusMap.get(LeadStatus.CLOSED_WON) ?? 0);
    const responded =
      (statusMap.get(LeadStatus.REPLIED) ?? 0) +
      (statusMap.get(LeadStatus.QUALIFIED) ?? 0) +
      (statusMap.get(LeadStatus.MEETING_SCHEDULED) ?? 0) +
      (statusMap.get(LeadStatus.CLOSED_WON) ?? 0);
    const qualified =
      (statusMap.get(LeadStatus.QUALIFIED) ?? 0) +
      (statusMap.get(LeadStatus.MEETING_SCHEDULED) ?? 0) +
      (statusMap.get(LeadStatus.CLOSED_WON) ?? 0);

    const funnel = [
      { stage: 'Importados', value: imported, ratio: 1 },
      { stage: 'Validados', value: validated, ratio: imported > 0 ? validated / imported : 0 },
      { stage: 'Contactados', value: contacted, ratio: validated > 0 ? contacted / validated : 0 },
      { stage: 'Respondieron', value: responded, ratio: contacted > 0 ? responded / contacted : 0 },
      { stage: 'Calificados', value: qualified, ratio: responded > 0 ? qualified / responded : 0 },
      {
        stage: 'Reunión agendada',
        value: dashboard.meetingsScheduled,
        ratio: qualified > 0 ? dashboard.meetingsScheduled / qualified : 0
      },
      {
        stage: 'Demo realizada',
        value: dashboard.meetingsDone,
        ratio: dashboard.meetingsScheduled > 0 ? dashboard.meetingsDone / dashboard.meetingsScheduled : 0
      }
    ];

    const channelPerformance = channelRows.map((row) => ({
      channel: row.channel,
      outbound: Number(row.outbound),
      inbound: Number(row.inbound)
    }));

    const regionDistribution = regionRows.map((row) => ({
      region: row.region,
      count: Number(row.count)
    }));

    const recentActivity = latestAuditEvents.map((event) => ({
      id: event.id,
      title: event.eventType,
      subtitle: `${event.aggregateType} / ${event.aggregateId}`,
      timestamp: event.createdAt
    }));

    const agentStatus = agentRows.map((row) => {
      const successes = Number(row.successes);
      const failures = Number(row.failures);
      const total = Number(row.total);
      const health = failures > successes ? 'pausado' : 'activo';

      return {
        agentName: row.agentName,
        queueDepth: Math.max(0, total - successes),
        successes,
        failures,
        health
      };
    });

    return {
      kpis: dashboard,
      funnel,
      channelPerformance,
      regionDistribution,
      recentActivity,
      agentStatus
    };
  }
}
