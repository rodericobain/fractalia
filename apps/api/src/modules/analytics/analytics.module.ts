import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  AgentRunEntity,
  AuditEventEntity,
  CampaignEntity,
  ContactEntity,
  ConversationEntity,
  HumanTaskEntity,
  MeetingEntity,
  MessageEntity
} from '../../database/entities';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactEntity,
      ConversationEntity,
      MessageEntity,
      MeetingEntity,
      CampaignEntity,
      HumanTaskEntity,
      AgentRunEntity,
      AuditEventEntity
    ])
  ],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
  exports: [AnalyticsService]
})
export class AnalyticsModule {}
