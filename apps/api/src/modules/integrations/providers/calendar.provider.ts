export interface CreateCalendarEventInput {
  summary: string;
  description?: string;
  start: string;
  end: string;
  timezone: string;
  attendees: string[];
}

export interface CalendarEventResult {
  eventId: string;
  meetLink?: string;
  htmlLink?: string;
}

export interface CalendarProvider {
  createEvent(input: CreateCalendarEventInput): Promise<CalendarEventResult>;
  rescheduleEvent(eventId: string, start: string, end: string): Promise<CalendarEventResult>;
  cancelEvent(eventId: string): Promise<void>;
}
