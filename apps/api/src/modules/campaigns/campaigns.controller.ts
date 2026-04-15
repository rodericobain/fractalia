import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CampaignStatus } from '../../database/entities';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignsService } from './campaigns.service';

@Controller('campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  @Roles('admin', 'manager', 'agent')
  list() {
    return this.campaignsService.list();
  }

  @Get(':id')
  @Roles('admin', 'manager', 'agent')
  getById(@Param('id') id: string) {
    return this.campaignsService.getById(id);
  }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: CreateCampaignDto) {
    return this.campaignsService.create(dto);
  }

  @Patch(':id/status/:status')
  @Roles('admin', 'manager')
  updateStatus(@Param('id') id: string, @Param('status') status: CampaignStatus) {
    return this.campaignsService.updateStatus(id, status);
  }
}
