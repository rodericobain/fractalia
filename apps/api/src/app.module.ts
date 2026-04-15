import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppEntities } from './database/entities';
import { AuthModule } from './common/auth/auth.module';
import { HealthModule } from './health/health.module';
import { LeadsModule } from './modules/leads/leads.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { ConversationsModule } from './modules/conversations/conversations.module';
import { MeetingsModule } from './modules/meetings/meetings.module';
import { KnowledgeModule } from './modules/knowledge/knowledge.module';
import { HumanReviewModule } from './modules/human-review/human-review.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AuditModule } from './modules/audit/audit.module';
import { PromptsModule } from './modules/prompts/prompts.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { AgentsModule } from './modules/agents/agents.module';
import { MetricsModule } from './common/metrics/metrics.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST ?? 'localhost',
      port: Number(process.env.POSTGRES_PORT ?? 5432),
      username: process.env.POSTGRES_USER ?? 'fractal',
      password: process.env.POSTGRES_PASSWORD ?? 'fractal_password',
      database: process.env.POSTGRES_DB ?? 'fractal_sales_ops',
      entities: AppEntities,
      synchronize: false,
      autoLoadEntities: true,
      logging: false
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: Number(process.env.THROTTLE_LIMIT_PER_MINUTE ?? 180)
      }
    ]),
    ScheduleModule.forRoot(),
    AuthModule,
    HealthModule,
    MetricsModule,
    LeadsModule,
    OrganizationsModule,
    CampaignsModule,
    TemplatesModule,
    ConversationsModule,
    MeetingsModule,
    KnowledgeModule,
    HumanReviewModule,
    AnalyticsModule,
    AuditModule,
    PromptsModule,
    IntegrationsModule,
    AgentsModule,
    ObservabilityModule,
    SettingsModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule {}
