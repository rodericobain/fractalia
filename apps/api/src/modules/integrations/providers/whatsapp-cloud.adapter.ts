import { Injectable } from '@nestjs/common';
import {
  SendWhatsAppInput,
  WhatsAppProvider,
  WhatsAppSendResult
} from './whatsapp.provider';

@Injectable()
export class WhatsAppCloudAdapter implements WhatsAppProvider {
  private readonly apiBase = process.env.WHATSAPP_CLOUD_API_BASE_URL ?? 'https://graph.facebook.com';
  private readonly apiVersion = process.env.WHATSAPP_CLOUD_API_VERSION ?? 'v21.0';
  private readonly phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  private readonly accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  async send(input: SendWhatsAppInput): Promise<WhatsAppSendResult> {
    if (!this.phoneNumberId || !this.accessToken) {
      return {
        providerMessageId: `wa-disabled-${Date.now()}`,
        status: 'failed'
      };
    }

    const url = `${this.apiBase}/${this.apiVersion}/${this.phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: input.to,
        type: 'text',
        text: { body: input.templateOrText }
      })
    });

    if (!response.ok) {
      return {
        providerMessageId: `wa-error-${Date.now()}`,
        status: 'failed'
      };
    }

    const payload = (await response.json()) as {
      messages?: Array<{ id: string }>;
    };

    return {
      providerMessageId: payload.messages?.[0]?.id ?? `wa-${Date.now()}`,
      status: 'sent'
    };
  }

  async parseWebhook(payload: unknown): Promise<Record<string, unknown>> {
    return payload as Record<string, unknown>;
  }
}
