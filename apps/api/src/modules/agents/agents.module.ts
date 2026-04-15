import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentRunEntity } from '../../database/entities';
import { AgentsController } from './agents.controller';
import { AgentsService } from './agents.service';

@Module({
  imports: [TypeOrmModule.forFeature([AgentRunEntity])],
  providers: [AgentsService],
  controllers: [AgentsController],
  exports: [AgentsService]
})
export class AgentsModule {}
