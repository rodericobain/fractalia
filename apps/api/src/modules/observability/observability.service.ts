import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AgentRunEntity,
  AgentRunStatus,
  AuditEventEntity,
  MessageEntity
} from '../../database/entities';

@Injectable()
export class ObservabilityService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(AuditEventEntity)
    private readonly auditRepository: Repository<AuditEventEntity>,
    @InjectRepository(AgentRunEntity)
    private readonly runRepository: Repository<AgentRunEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>
  ) {}

  async overview() {
    const [auditEvents, agentRuns, failedRuns, messages, dbNow] = await Promise.all([
      this.auditRepository.count(),
      this.runRepository.count(),
      this.runRepository.count({ where: { status: AgentRunStatus.FAILED } }),
      this.messageRepository.count(),
      this.dataSource.query('SELECT now() AS now')
    ]);

    return {
      auditEvents,
      agentRuns,
      failedRuns,
      messages,
      databaseTime: dbNow[0]?.now,
      timestamp: new Date().toISOString()
    };
  }
}
