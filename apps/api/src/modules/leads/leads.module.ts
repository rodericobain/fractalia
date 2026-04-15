import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactEntity, LeadScoreEntity, OrganizationEntity } from '../../database/entities';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';

@Module({
  imports: [TypeOrmModule.forFeature([ContactEntity, LeadScoreEntity, OrganizationEntity])],
  providers: [LeadsService],
  controllers: [LeadsController],
  exports: [LeadsService]
})
export class LeadsModule {}
