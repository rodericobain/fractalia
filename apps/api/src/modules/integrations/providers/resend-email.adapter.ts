import { Injectable } from '@nestjs/common';
import { EmailProvider, EmailSendResult, SendEmailInput } from './email.provider';

@Injectable()
export class ResendEmailAdapter implements EmailProvider {
  private readonly apiKey = process.env.RESEND_API_KEY;
  private readonly from = process.env.RESEND_FROM_EMAIL ?? 'ventas@fractal.cl';

  async send(input: SendEmailInput): Promise<EmailSendResult> {
    if (!this.apiKey) {
      return {
        providerMessageId: `resend-disabled-${Date.now()}`,
        status: 'failed'
      };
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: this.from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        tags: Object.entries(input.metadata ?? {}).map(([name, value]) => ({
          name,
          value: String(value)
        }))
      })
    });

    if (!response.ok) {
      return {
        providerMessageId: `resend-error-${Date.now()}`,
        status: 'failed'
      };
    }

    const payload = (await response.json()) as { id: string };
    return {
      providerMessageId: payload.id,
      status: 'sent'
    };
  }

  async parseWebhook(payload: unknown): Promise<Record<string, unknown>> {
    return payload as Record<string, unknown>;
  }
}
