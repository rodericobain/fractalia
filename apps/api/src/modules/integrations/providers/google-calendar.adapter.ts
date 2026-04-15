import { Injectable } from '@nestjs/common';
import {
  CalendarEventResult,
  CalendarProvider,
  CreateCalendarEventInput
} from './calendar.provider';

@Injectable()
export class GoogleCalendarAdapter implements CalendarProvider {
  private readonly calendarId = process.env.GOOGLE_CALENDAR_ID ?? 'primary';

  async createEvent(input: CreateCalendarEventInput): Promise<CalendarEventResult> {
    const accessToken = process.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) {
      return {
        eventId: `calendar-local-${Date.now()}`,
        meetLink: `https://meet.google.com/${Math.random().toString(36).substring(2, 12)}`
      };
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events?conferenceDataVersion=1`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary: input.summary,
          description: input.description,
          start: { dateTime: input.start, timeZone: input.timezone },
          end: { dateTime: input.end, timeZone: input.timezone },
          attendees: input.attendees.map((email) => ({ email })),
          conferenceData: {
            createRequest: {
              requestId: `fractal-${Date.now()}`,
              conferenceSolutionKey: { type: 'hangoutsMeet' }
            }
          }
        })
      }
    );

    const payload = (await response.json()) as Record<string, unknown>;
    return {
      eventId: String(payload.id ?? `calendar-${Date.now()}`),
      meetLink: String(payload.hangoutLink ?? ''),
      htmlLink: String(payload.htmlLink ?? '')
    };
  }

  async rescheduleEvent(eventId: string, start: string, end: string): Promise<CalendarEventResult> {
    const accessToken = process.env.GOOGLE_ACCESS_TOKEN;
    if (!accessToken) {
      return {
        eventId,
        meetLink: `https://meet.google.com/${Math.random().toString(36).substring(2, 12)}`
      };
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events/${eventId}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          start: { dateTime: start, timeZone: 'America/Santiago' },
          end: { dateTime: end, timeZone: 'America/Santiago' }
        })
      }
    );

    const payload = (await response.json()) as Record<string, unknown>;
    return {
      eventId: String(payload.id ?? eventId),
      meetLink: String(payload.hangoutLink ?? ''),
      htmlLink: String(payload.htmlLink ?? '')
    };
  }

  async cancelEvent(eventId: string): Promise<void> {
    const accessToken = process.env.GOOGLE_ACCESS_TOKEN;
    if (!accessToken) return;

    await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events/${eventId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );
  }
}
