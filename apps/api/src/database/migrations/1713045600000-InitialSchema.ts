import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1713045600000 implements MigrationInterface {
  name = 'InitialSchema1713045600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE organization_commercial_status_enum AS ENUM ('new','qualified','engaged','negotiation','won','lost');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE contact_lead_status_enum AS ENUM ('imported','validated','enriched','contacted','replied','qualified','meeting_scheduled','handoff','closed_won','closed_lost');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE communication_channel_enum AS ENUM ('email','whatsapp');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE template_status_enum AS ENUM ('active','inactive','draft');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE campaign_status_enum AS ENUM ('draft','active','paused','completed');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE conversation_status_enum AS ENUM ('open','waiting_response','qualified','escalated','closed');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE message_direction_enum AS ENUM ('inbound','outbound');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE message_status_enum AS ENUM ('queued','sent','delivered','read','failed','received');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE meeting_status_enum AS ENUM ('proposed','scheduled','completed','cancelled','no_show');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE agent_run_status_enum AS ENUM ('started','success','failed','retrying');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE knowledge_document_status_enum AS ENUM ('draft','active','archived');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE human_task_status_enum AS ENUM ('pending','assigned','approved','rejected','done');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE prompt_status_enum AS ENUM ('active','inactive');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS organizations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(160) NOT NULL,
        region varchar(80),
        comuna varchar(80),
        dependency varchar(80),
        website varchar(180),
        "estimatedSize" int,
        observations text,
        "commercialStatus" organization_commercial_status_enum NOT NULL DEFAULT 'new',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email varchar(160) NOT NULL UNIQUE,
        "fullName" varchar(120) NOT NULL,
        "passwordHash" varchar(200) NOT NULL,
        roles text[] NOT NULL DEFAULT '{admin}',
        active boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE IF NOT EXISTS contacts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "firstName" varchar(120) NOT NULL,
        "lastName" varchar(120),
        role varchar(160),
        email varchar(180),
        phone varchar(60),
        "normalizedPhone" varchar(60),
        source varchar(80) NOT NULL DEFAULT 'import',
        "leadStatus" contact_lead_status_enum NOT NULL DEFAULT 'imported',
        "preferredChannel" communication_channel_enum NOT NULL DEFAULT 'email',
        score numeric(5,2) NOT NULL DEFAULT 0,
        "lastContactedAt" timestamptz,
        tags text[] NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        "organizationId" uuid,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_contacts_organization FOREIGN KEY ("organizationId") REFERENCES organizations(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS "IDX_contacts_email" ON contacts(email);
      CREATE INDEX IF NOT EXISTS "IDX_contacts_phone" ON contacts("normalizedPhone");
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_contacts_email_org" ON contacts (lower(email), coalesce("organizationId", '00000000-0000-0000-0000-000000000000'::uuid)) WHERE email IS NOT NULL;

      CREATE TABLE IF NOT EXISTS lead_scores (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "contactId" uuid NOT NULL,
        "modelVersion" varchar(40) NOT NULL,
        score numeric(5,2) NOT NULL,
        "fitScore" numeric(5,2) NOT NULL DEFAULT 0,
        "intentScore" numeric(5,2) NOT NULL DEFAULT 0,
        "engagementScore" numeric(5,2) NOT NULL DEFAULT 0,
        rationale text,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_scores_contact FOREIGN KEY ("contactId") REFERENCES contacts(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS "IDX_scores_contact" ON lead_scores("contactId");

      CREATE TABLE IF NOT EXISTS templates (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(150) NOT NULL,
        channel communication_channel_enum NOT NULL,
        role varchar(120) NOT NULL,
        objective varchar(120) NOT NULL,
        version int NOT NULL DEFAULT 1,
        status template_status_enum NOT NULL DEFAULT 'draft',
        content text NOT NULL,
        variables jsonb NOT NULL DEFAULT '{}'::jsonb,
        preview text,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT uq_template_name_version UNIQUE(name, version)
      );

      CREATE TABLE IF NOT EXISTS campaigns (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(150) NOT NULL,
        description text,
        "segmentCriteria" jsonb NOT NULL DEFAULT '{}'::jsonb,
        status campaign_status_enum NOT NULL DEFAULT 'draft',
        "dailyLimit" int NOT NULL DEFAULT 100,
        "retryPolicy" jsonb NOT NULL DEFAULT '{"retries":3,"backoffSeconds":60}'::jsonb,
        "startsAt" timestamptz,
        "endsAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE IF NOT EXISTS campaign_steps (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "campaignId" uuid NOT NULL,
        "stepOrder" int NOT NULL,
        channel communication_channel_enum NOT NULL,
        "templateId" uuid,
        "delayHours" int NOT NULL DEFAULT 0,
        active boolean NOT NULL DEFAULT true,
        metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_campaign_steps_campaign FOREIGN KEY ("campaignId") REFERENCES campaigns(id) ON DELETE CASCADE,
        CONSTRAINT fk_campaign_steps_template FOREIGN KEY ("templateId") REFERENCES templates(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS "IDX_campaign_steps_campaign" ON campaign_steps("campaignId", "stepOrder");

      CREATE TABLE IF NOT EXISTS conversations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "contactId" uuid NOT NULL,
        "organizationId" uuid,
        "campaignId" uuid,
        status conversation_status_enum NOT NULL DEFAULT 'open',
        "detectedIntent" varchar(120),
        "detectedObjection" varchar(180),
        sentiment varchar(30),
        "preferredChannel" communication_channel_enum NOT NULL DEFAULT 'email',
        "nextBestAction" text,
        "escalatedToHuman" boolean NOT NULL DEFAULT false,
        "lastMessageAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_conversations_contact FOREIGN KEY ("contactId") REFERENCES contacts(id) ON DELETE CASCADE,
        CONSTRAINT fk_conversations_org FOREIGN KEY ("organizationId") REFERENCES organizations(id) ON DELETE SET NULL,
        CONSTRAINT fk_conversations_campaign FOREIGN KEY ("campaignId") REFERENCES campaigns(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS "IDX_conversations_contact" ON conversations("contactId", status);

      CREATE TABLE IF NOT EXISTS messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "conversationId" uuid NOT NULL,
        direction message_direction_enum NOT NULL,
        channel communication_channel_enum NOT NULL,
        content text NOT NULL,
        "providerMessageId" varchar(160),
        "correlationId" varchar(160),
        status message_status_enum NOT NULL DEFAULT 'queued',
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        "sentAt" timestamptz,
        "receivedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_messages_conversation FOREIGN KEY ("conversationId") REFERENCES conversations(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS "IDX_messages_provider_message_id" ON messages("providerMessageId");
      CREATE INDEX IF NOT EXISTS "IDX_messages_correlation_id" ON messages("correlationId");

      CREATE TABLE IF NOT EXISTS meetings (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "contactId" uuid NOT NULL,
        "organizationId" uuid,
        "conversationId" uuid,
        status meeting_status_enum NOT NULL DEFAULT 'proposed',
        "rescheduleCount" int NOT NULL DEFAULT 0,
        "startAt" timestamptz NOT NULL,
        "endAt" timestamptz NOT NULL,
        timezone varchar(80) NOT NULL DEFAULT 'America/Santiago',
        "googleEventId" varchar(160),
        "googleMeetLink" varchar(240),
        "cancelReason" text,
        notes text,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_meetings_contact FOREIGN KEY ("contactId") REFERENCES contacts(id) ON DELETE CASCADE,
        CONSTRAINT fk_meetings_org FOREIGN KEY ("organizationId") REFERENCES organizations(id) ON DELETE SET NULL,
        CONSTRAINT fk_meetings_conversation FOREIGN KEY ("conversationId") REFERENCES conversations(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS "IDX_meetings_status_start" ON meetings(status, "startAt");

      CREATE TABLE IF NOT EXISTS agent_runs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "agentName" varchar(120) NOT NULL,
        "queueName" varchar(120) NOT NULL,
        "jobId" varchar(120) NOT NULL,
        "idempotencyKey" varchar(180) NOT NULL UNIQUE,
        status agent_run_status_enum NOT NULL DEFAULT 'started',
        input jsonb NOT NULL DEFAULT '{}'::jsonb,
        output jsonb NOT NULL DEFAULT '{}'::jsonb,
        "durationMs" int NOT NULL DEFAULT 0,
        error text,
        "startedAt" timestamptz NOT NULL,
        "finishedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE IF NOT EXISTS knowledge_documents (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title varchar(180) NOT NULL,
        version int NOT NULL DEFAULT 1,
        status knowledge_document_status_enum NOT NULL DEFAULT 'draft',
        "sourceType" varchar(100) NOT NULL DEFAULT 'manual',
        content text NOT NULL,
        tags text[] NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE IF NOT EXISTS knowledge_chunks (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "documentId" uuid NOT NULL,
        "chunkIndex" int NOT NULL,
        content text NOT NULL,
        embedding jsonb NOT NULL DEFAULT '{}'::jsonb,
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT fk_chunks_document FOREIGN KEY ("documentId") REFERENCES knowledge_documents(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS "IDX_chunks_document" ON knowledge_chunks("documentId", "chunkIndex");

      CREATE TABLE IF NOT EXISTS human_tasks (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        type varchar(120) NOT NULL,
        priority int NOT NULL DEFAULT 3,
        "conversationId" uuid,
        "contactId" uuid,
        assignee varchar(120),
        status human_task_status_enum NOT NULL DEFAULT 'pending',
        payload jsonb NOT NULL DEFAULT '{}'::jsonb,
        resolution text,
        "dueAt" timestamptz,
        "resolvedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );
      CREATE INDEX IF NOT EXISTS "IDX_human_task_status_priority" ON human_tasks(status, priority);

      CREATE TABLE IF NOT EXISTS audit_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "eventType" varchar(120) NOT NULL,
        "aggregateType" varchar(120) NOT NULL,
        "aggregateId" varchar(120) NOT NULL,
        "actorType" varchar(80) NOT NULL DEFAULT 'system',
        "actorId" varchar(120),
        "correlationId" varchar(160),
        "causationId" varchar(160),
        payload jsonb NOT NULL DEFAULT '{}'::jsonb,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );
      CREATE INDEX IF NOT EXISTS "IDX_audit_events_aggregate" ON audit_events("aggregateType", "aggregateId");

      CREATE TABLE IF NOT EXISTS prompts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(120) NOT NULL,
        version int NOT NULL DEFAULT 1,
        channel communication_channel_enum NOT NULL,
        "targetRole" varchar(120) NOT NULL,
        objective varchar(160) NOT NULL,
        text text NOT NULL,
        status prompt_status_enum NOT NULL DEFAULT 'active',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        CONSTRAINT uq_prompt_name_version_channel UNIQUE(name, version, channel)
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS prompts;
      DROP TABLE IF EXISTS audit_events;
      DROP TABLE IF EXISTS human_tasks;
      DROP TABLE IF EXISTS knowledge_chunks;
      DROP TABLE IF EXISTS knowledge_documents;
      DROP TABLE IF EXISTS agent_runs;
      DROP TABLE IF EXISTS meetings;
      DROP TABLE IF EXISTS messages;
      DROP TABLE IF EXISTS conversations;
      DROP TABLE IF EXISTS campaign_steps;
      DROP TABLE IF EXISTS campaigns;
      DROP TABLE IF EXISTS templates;
      DROP TABLE IF EXISTS lead_scores;
      DROP TABLE IF EXISTS contacts;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS organizations;

      DROP TYPE IF EXISTS prompt_status_enum;
      DROP TYPE IF EXISTS human_task_status_enum;
      DROP TYPE IF EXISTS knowledge_document_status_enum;
      DROP TYPE IF EXISTS agent_run_status_enum;
      DROP TYPE IF EXISTS meeting_status_enum;
      DROP TYPE IF EXISTS message_status_enum;
      DROP TYPE IF EXISTS message_direction_enum;
      DROP TYPE IF EXISTS conversation_status_enum;
      DROP TYPE IF EXISTS campaign_status_enum;
      DROP TYPE IF EXISTS template_status_enum;
      DROP TYPE IF EXISTS communication_channel_enum;
      DROP TYPE IF EXISTS contact_lead_status_enum;
      DROP TYPE IF EXISTS organization_commercial_status_enum;
    `);
  }
}
