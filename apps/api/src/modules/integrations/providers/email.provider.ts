export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  metadata?: Record<string, unknown>;
}

export interface EmailSendResult {
  providerMessageId: string;
  status: 'queued' | 'sent' | 'failed';
}

export interface EmailProvider {
  send(input: SendEmailInput): Promise<EmailSendResult>;
  parseWebhook(payload: unknown): Promise<Record<string, unknown>>;
}
