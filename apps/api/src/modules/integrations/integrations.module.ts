import { Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { CALENDAR_PROVIDER, EMAIL_PROVIDER, WHATSAPP_PROVIDER } from './tokens';
import { MockEmailAdapter } from './providers/mock-email.adapter';
import { ResendEmailAdapter } from './providers/resend-email.adapter';
import { WhatsAppCloudAdapter } from './providers/whatsapp-cloud.adapter';
import { GoogleCalendarAdapter } from './providers/google-calendar.adapter';
import { NoopWhatsAppAdapter } from './providers/noop-whatsapp.adapter';

@Module({
  controllers: [IntegrationsController],
  providers: [
    IntegrationsService,
    ResendEmailAdapter,
    MockEmailAdapter,
    WhatsAppCloudAdapter,
    NoopWhatsAppAdapter,
    GoogleCalendarAdapter,
    {
      provide: EMAIL_PROVIDER,
      useFactory: (resend: ResendEmailAdapter, mock: MockEmailAdapter) =>
        process.env.RESEND_API_KEY ? resend : mock,
      inject: [ResendEmailAdapter, MockEmailAdapter]
    },
    {
      provide: WHATSAPP_PROVIDER,
      useFactory: (whatsappCloud: WhatsAppCloudAdapter, noop: NoopWhatsAppAdapter) =>
        process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN
          ? whatsappCloud
          : noop,
      inject: [WhatsAppCloudAdapter, NoopWhatsAppAdapter]
    },
    {
      provide: CALENDAR_PROVIDER,
      useExisting: GoogleCalendarAdapter
    }
  ],
  exports: [IntegrationsService, EMAIL_PROVIDER, WHATSAPP_PROVIDER, CALENDAR_PROVIDER]
})
export class IntegrationsModule {}
