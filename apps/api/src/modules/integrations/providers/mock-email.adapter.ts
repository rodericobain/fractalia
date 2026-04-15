import { Injectable } from '@nestjs/common';
import { EmailProvider, EmailSendResult, SendEmailInput } from './email.provider';

@Injectable()
export class MockEmailAdapter implements EmailProvider {
  async send(_: SendEmailInput): Promise<EmailSendResult> {
    return {
      providerMessageId: `mock-email-${Date.now()}`,
      status: 'sent'
    };
  }

  async parseWebhook(payload: unknown): Promise<Record<string, unknown>> {
    return payload as Record<string, unknown>;
  }
}
