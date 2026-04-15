import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { listAgentContracts } from './agent-contracts';
import { TriggerAgentDto } from './dto/trigger-agent.dto';
import { AgentsService } from './agents.service';

@Controller('agents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get('catalog')
  @Roles('admin', 'manager', 'agent')
  catalog() {
    return {
      agents: listAgentContracts()
    };
  }

  @Get('runs')
  @Roles('admin', 'manager', 'agent')
  runs() {
    return this.agentsService.listRuns();
  }

  @Post('trigger')
  @Roles('admin', 'manager', 'agent')
  trigger(@Body() dto: TriggerAgentDto) {
    return this.agentsService.trigger(dto);
  }
}
