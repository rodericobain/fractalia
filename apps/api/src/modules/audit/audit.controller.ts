import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuditService } from './audit.service';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';

@Controller('audit-events')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Post()
  @Roles('admin', 'manager', 'agent')
  create(@Body() dto: CreateAuditEventDto) {
    return this.auditService.create(dto);
  }

  @Get()
  @Roles('admin', 'manager')
  list(@Query('limit') limit?: string) {
    return this.auditService.list(limit ? Number(limit) : 200);
  }

  @Get('trace/lead/:leadId')
  @Roles('admin', 'manager', 'agent')
  traceLead(@Param('leadId') leadId: string) {
    return this.auditService.traceByLead(leadId);
  }

  @Get('trace/campaign/:campaignId')
  @Roles('admin', 'manager', 'agent')
  traceCampaign(@Param('campaignId') campaignId: string) {
    return this.auditService.traceByCampaign(campaignId);
  }
}
