export * from './agent-run.entity';
export * from './audit-event.entity';
export * from './base.entity';
export * from './campaign-step.entity';
export * from './campaign.entity';
export * from './contact.entity';
export * from './conversation.entity';
export * from './human-task.entity';
export * from './knowledge-chunk.entity';
export * from './knowledge-document.entity';
export * from './lead-score.entity';
export * from './meeting.entity';
export * from './message.entity';
export * from './organization.entity';
export * from './prompt.entity';
export * from './template.entity';
export * from './user.entity';

import { AgentRunEntity } from './agent-run.entity';
import { AuditEventEntity } from './audit-event.entity';
import { CampaignStepEntity } from './campaign-step.entity';
import { CampaignEntity } from './campaign.entity';
import { ContactEntity } from './contact.entity';
import { ConversationEntity } from './conversation.entity';
import { HumanTaskEntity } from './human-task.entity';
import { KnowledgeChunkEntity } from './knowledge-chunk.entity';
import { KnowledgeDocumentEntity } from './knowledge-document.entity';
import { LeadScoreEntity } from './lead-score.entity';
import { MeetingEntity } from './meeting.entity';
import { MessageEntity } from './message.entity';
import { OrganizationEntity } from './organization.entity';
import { PromptEntity } from './prompt.entity';
import { TemplateEntity } from './template.entity';
import { UserEntity } from './user.entity';

export const AppEntities = [
  OrganizationEntity,
  ContactEntity,
  LeadScoreEntity,
  CampaignEntity,
  CampaignStepEntity,
  TemplateEntity,
  ConversationEntity,
  MessageEntity,
  MeetingEntity,
  AgentRunEntity,
  KnowledgeDocumentEntity,
  KnowledgeChunkEntity,
  HumanTaskEntity,
  AuditEventEntity,
  PromptEntity,
  UserEntity
];
