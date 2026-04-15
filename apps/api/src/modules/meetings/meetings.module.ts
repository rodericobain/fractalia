import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingEntity } from '../../database/entities';
import { IntegrationsModule } from '../integrations/integrations.module';
import { MeetingsController } from './meetings.controller';
import { MeetingsService } from './meetings.service';

@Module({
  imports: [TypeOrmModule.forFeature([MeetingEntity]), IntegrationsModule],
  providers: [MeetingsService],
  controllers: [MeetingsController],
  exports: [MeetingsService]
})
export class MeetingsModule {}
