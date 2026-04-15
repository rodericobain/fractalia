import { MigrationInterface, QueryRunner } from 'typeorm';

export class OperationalIndexes1713045601000 implements MigrationInterface {
  name = 'OperationalIndexes1713045601000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_contacts_status" ON contacts("leadStatus");
      CREATE INDEX IF NOT EXISTS "IDX_contacts_org" ON contacts("organizationId");
      CREATE INDEX IF NOT EXISTS "IDX_contacts_source" ON contacts(source);

      CREATE INDEX IF NOT EXISTS "IDX_conversations_campaign" ON conversations("campaignId", status);
      CREATE INDEX IF NOT EXISTS "IDX_conversations_last_message" ON conversations("lastMessageAt");

      CREATE INDEX IF NOT EXISTS "IDX_messages_conversation_created" ON messages("conversationId", "createdAt");

      CREATE INDEX IF NOT EXISTS "IDX_meetings_contact_status" ON meetings("contactId", status);
      CREATE INDEX IF NOT EXISTS "IDX_meetings_conversation" ON meetings("conversationId");

      CREATE INDEX IF NOT EXISTS "IDX_agent_runs_agent_status" ON agent_runs("agentName", status, "createdAt");
      CREATE INDEX IF NOT EXISTS "IDX_agent_runs_started_at" ON agent_runs("startedAt");

      CREATE INDEX IF NOT EXISTS "IDX_audit_events_created_at" ON audit_events("createdAt");
      CREATE INDEX IF NOT EXISTS "IDX_audit_events_event_type" ON audit_events("eventType");

      CREATE INDEX IF NOT EXISTS "IDX_human_tasks_conversation" ON human_tasks("conversationId");
      CREATE INDEX IF NOT EXISTS "IDX_human_tasks_contact" ON human_tasks("contactId");

      CREATE INDEX IF NOT EXISTS "IDX_campaigns_status" ON campaigns(status);
      CREATE INDEX IF NOT EXISTS "IDX_campaigns_starts_at" ON campaigns("startsAt");

      CREATE INDEX IF NOT EXISTS "IDX_lead_scores_contact_created" ON lead_scores("contactId", "createdAt");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_lead_scores_contact_created";
      DROP INDEX IF EXISTS "IDX_campaigns_starts_at";
      DROP INDEX IF EXISTS "IDX_campaigns_status";
      DROP INDEX IF EXISTS "IDX_human_tasks_contact";
      DROP INDEX IF EXISTS "IDX_human_tasks_conversation";
      DROP INDEX IF EXISTS "IDX_audit_events_event_type";
      DROP INDEX IF EXISTS "IDX_audit_events_created_at";
      DROP INDEX IF EXISTS "IDX_agent_runs_started_at";
      DROP INDEX IF EXISTS "IDX_agent_runs_agent_status";
      DROP INDEX IF EXISTS "IDX_meetings_conversation";
      DROP INDEX IF EXISTS "IDX_meetings_contact_status";
      DROP INDEX IF EXISTS "IDX_messages_conversation_created";
      DROP INDEX IF EXISTS "IDX_conversations_last_message";
      DROP INDEX IF EXISTS "IDX_conversations_campaign";
      DROP INDEX IF EXISTS "IDX_contacts_source";
      DROP INDEX IF EXISTS "IDX_contacts_org";
      DROP INDEX IF EXISTS "IDX_contacts_status";
    `);
  }
}
