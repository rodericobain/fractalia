import { Injectable } from '@nestjs/common';
import {
  SendWhatsAppInput,
  WhatsAppProvider,
  WhatsAppSendResult
} from './whatsapp.provider';

@Injectable()
export class NoopWhatsAppAdapter implements WhatsAppProvider {
  async send(input: SendWhatsAppInput): Promise<WhatsAppSendResult> {
    return {
      providerMessageId: `wa-noop-${Date.now()}`,
      status: 'queued'
    };
  }

  async parseWebhook(payload: unknown): Promise<Record<string, unknown>> {
    return payload as Record<string, unknown>;
  }
}
