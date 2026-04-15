import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  AgentRunEntity,
  AuditEventEntity,
  CampaignEntity,
  ContactEntity,
  ConversationEntity,
  MeetingEntity,
  MessageEntity
} from '../../database/entities';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AuditEventEntity,
      ContactEntity,
      CampaignEntity,
      ConversationEntity,
      MessageEntity,
      MeetingEntity,
      AgentRunEntity
    ])
  ],
  providers: [AuditService],
  controllers: [AuditController],
  exports: [AuditService]
})
export class AuditModule {}
