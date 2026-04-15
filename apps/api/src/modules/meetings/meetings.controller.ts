import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { RescheduleMeetingDto } from './dto/reschedule-meeting.dto';
import { MeetingsService } from './meetings.service';

@Controller('meetings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Get()
  @Roles('admin', 'manager', 'agent')
  list() {
    return this.meetingsService.list();
  }

  @Post()
  @Roles('admin', 'manager', 'agent')
  create(@Body() dto: CreateMeetingDto) {
    return this.meetingsService.create(dto);
  }

  @Patch(':id/reschedule')
  @Roles('admin', 'manager', 'agent')
  reschedule(@Param('id') id: string, @Body() dto: RescheduleMeetingDto) {
    return this.meetingsService.reschedule(id, dto);
  }

  @Patch(':id/cancel')
  @Roles('admin', 'manager', 'agent')
  cancel(@Param('id') id: string, @Body() payload: { reason?: string }) {
    return this.meetingsService.cancel(id, payload.reason);
  }
}
