import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MeetingEntity, MeetingStatus } from '../../database/entities';
import { IntegrationsService } from '../integrations/integrations.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { RescheduleMeetingDto } from './dto/reschedule-meeting.dto';

@Injectable()
export class MeetingsService {
  constructor(
    @InjectRepository(MeetingEntity)
    private readonly meetingRepository: Repository<MeetingEntity>,
    private readonly integrationsService: IntegrationsService
  ) {}

  list() {
    return this.meetingRepository.find({
      relations: { contact: true, organization: true, conversation: true },
      order: { startAt: 'ASC' }
    });
  }

  async create(dto: CreateMeetingDto) {
    const event = await this.integrationsService.createCalendarEvent(
      dto.summary,
      dto.startAt,
      dto.endAt,
      dto.attendees
    );

    const meeting = this.meetingRepository.create({
      contactId: dto.contactId,
      organizationId: dto.organizationId,
      conversationId: dto.conversationId,
      startAt: new Date(dto.startAt),
      endAt: new Date(dto.endAt),
      status: dto.status ?? MeetingStatus.SCHEDULED,
      timezone: dto.timezone ?? 'America/Santiago',
      googleEventId: event.eventId,
      googleMeetLink: event.meetLink,
      notes: dto.notes
    });

    return this.meetingRepository.save(meeting);
  }

  async reschedule(id: string, dto: RescheduleMeetingDto) {
    const meeting = await this.meetingRepository.findOne({ where: { id } });
    if (!meeting) throw new NotFoundException('Reunión no encontrada');

    if (meeting.googleEventId) {
      const event = await this.integrationsService.rescheduleCalendarEvent(
        meeting.googleEventId,
        dto.startAt,
        dto.endAt
      );
      meeting.googleMeetLink = event.meetLink ?? meeting.googleMeetLink;
    }

    meeting.startAt = new Date(dto.startAt);
    meeting.endAt = new Date(dto.endAt);
    meeting.rescheduleCount += 1;

    return this.meetingRepository.save(meeting);
  }

  async cancel(id: string, reason?: string) {
    const meeting = await this.meetingRepository.findOne({ where: { id } });
    if (!meeting) throw new NotFoundException('Reunión no encontrada');

    if (meeting.googleEventId) {
      await this.integrationsService.cancelCalendarEvent(meeting.googleEventId);
    }

    meeting.status = MeetingStatus.CANCELLED;
    meeting.cancelReason = reason;

    return this.meetingRepository.save(meeting);
  }
}
