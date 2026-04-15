import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentRunEntity, AuditEventEntity, MessageEntity } from '../../database/entities';
import { ObservabilityController } from './observability.controller';
import { ObservabilityService } from './observability.service';

@Module({
  imports: [TypeOrmModule.forFeature([AuditEventEntity, AgentRunEntity, MessageEntity])],
  providers: [ObservabilityService],
  controllers: [ObservabilityController],
  exports: [ObservabilityService]
})
export class ObservabilityModule {}
