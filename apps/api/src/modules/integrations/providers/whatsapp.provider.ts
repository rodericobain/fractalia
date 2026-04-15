export interface SendWhatsAppInput {
  to: string;
  templateOrText: string;
  correlationId?: string;
  metadata?: Record<string, unknown>;
}

export interface WhatsAppSendResult {
  providerMessageId: string;
  status: 'queued' | 'sent' | 'failed';
}

export interface WhatsAppProvider {
  send(input: SendWhatsAppInput): Promise<WhatsAppSendResult>;
  parseWebhook(payload: unknown): Promise<Record<string, unknown>>;
}
