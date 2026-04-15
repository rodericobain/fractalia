import { Inject, Injectable } from '@nestjs/common';
import { EMAIL_PROVIDER, WHATSAPP_PROVIDER, CALENDAR_PROVIDER } from './tokens';
import { EmailProvider } from './providers/email.provider';
import { WhatsAppProvider } from './providers/whatsapp.provider';
import { CalendarProvider } from './providers/calendar.provider';

@Injectable()
export class IntegrationsService {
  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
    @Inject(WHATSAPP_PROVIDER)
    private readonly whatsappProvider: WhatsAppProvider,
    @Inject(CALENDAR_PROVIDER)
    private readonly calendarProvider: CalendarProvider
  ) {}

  sendEmail(to: string, subject: string, html: string) {
    return this.emailProvider.send({ to, subject, html });
  }

  sendWhatsApp(to: string, templateOrText: string, correlationId?: string) {
    return this.whatsappProvider.send({ to, templateOrText, correlationId });
  }

  createCalendarEvent(summary: string, start: string, end: string, attendees: string[]) {
    return this.calendarProvider.createEvent({
      summary,
      start,
      end,
      attendees,
      timezone: 'America/Santiago'
    });
  }

  rescheduleCalendarEvent(eventId: string, start: string, end: string) {
    return this.calendarProvider.rescheduleEvent(eventId, start, end);
  }

  cancelCalendarEvent(eventId: string) {
    return this.calendarProvider.cancelEvent(eventId);
  }
}
