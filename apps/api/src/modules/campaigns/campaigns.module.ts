import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignEntity, CampaignStepEntity } from '../../database/entities';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

@Module({
  imports: [TypeOrmModule.forFeature([CampaignEntity, CampaignStepEntity])],
  providers: [CampaignsService],
  controllers: [CampaignsController],
  exports: [CampaignsService]
})
export class CampaignsModule {}
