import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateHumanTaskDto } from './dto/create-human-task.dto';
import { HumanReviewService } from './human-review.service';

@Controller('human-review')
@UseGuards(JwtAuthGuard, RolesGuard)
export class HumanReviewController {
  constructor(private readonly humanReviewService: HumanReviewService) {}

  @Get('tasks')
  @Roles('admin', 'manager', 'agent')
  list() {
    return this.humanReviewService.list();
  }

  @Post('tasks')
  @Roles('admin', 'manager', 'agent')
  create(@Body() dto: CreateHumanTaskDto) {
    return this.humanReviewService.create(dto);
  }

  @Patch('tasks/:id/assign')
  @Roles('admin', 'manager')
  assign(@Param('id') id: string, @Body() payload: { assignee: string }) {
    return this.humanReviewService.assign(id, payload.assignee);
  }

  @Patch('tasks/:id/resolve')
  @Roles('admin', 'manager', 'agent')
  resolve(
    @Param('id') id: string,
    @Body() payload: { resolution: string; approved: boolean }
  ) {
    return this.humanReviewService.resolve(id, payload.resolution, payload.approved);
  }
}
