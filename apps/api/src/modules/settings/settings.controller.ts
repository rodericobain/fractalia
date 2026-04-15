import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  private readonly integrationRequirements = {
    resend: ['RESEND_API_KEY', 'RESEND_FROM_EMAIL'],
    whatsappCloud: [
      'WHATSAPP_CLOUD_API_BASE_URL',
      'WHATSAPP_CLOUD_API_VERSION',
      'WHATSAPP_PHONE_NUMBER_ID',
      'WHATSAPP_ACCESS_TOKEN',
      'WHATSAPP_WEBHOOK_VERIFY_TOKEN'
    ],
    googleCalendar: [
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET',
      'GOOGLE_REDIRECT_URI',
      'GOOGLE_CALENDAR_ID',
      'GOOGLE_ACCESS_TOKEN'
    ],
    n8n: ['N8N_WEBHOOK_BASE_URL', 'N8N_BACKEND_BASE_URL', 'N8N_BASIC_AUTH_USER', 'N8N_BASIC_AUTH_PASSWORD'],
    qdrant: ['QDRANT_URL']
  } as const;

  @Get()
  @Roles('admin', 'manager')
  getSettings() {
    const getMissing = (vars: readonly string[]) =>
      vars.filter((variable) => {
        const value = process.env[variable];
        return !value || value.trim().length === 0;
      });

    const resendMissing = getMissing(this.integrationRequirements.resend);
    const whatsappMissing = getMissing(this.integrationRequirements.whatsappCloud);
    const googleCalendarMissing = getMissing(this.integrationRequirements.googleCalendar);
    const n8nMissing = getMissing(this.integrationRequirements.n8n);
    const qdrantMissing = getMissing(this.integrationRequirements.qdrant);

    return {
      appName: 'Fractal Sales Ops Hub',
      locale: 'es-CL',
      timezone: 'America/Santiago',
      providers: {
        email: resendMissing.length === 0 ? 'resend' : 'mock-email-adapter',
        whatsapp: whatsappMissing.length === 0 ? 'whatsapp-cloud' : 'disabled',
        calendar: googleCalendarMissing.length === 0 ? 'google-calendar' : 'local-fallback',
        n8n: n8nMissing.length === 0 ? 'configured' : 'partial',
        qdrant: qdrantMissing.length === 0 ? 'configured' : 'partial'
      },
      limits: {
        rateLimitPerMinute: Number(process.env.THROTTLE_LIMIT_PER_MINUTE ?? 180)
      },
      activationReadiness: {
        resend: {
          ready: resendMissing.length === 0,
          missingVariables: resendMissing
        },
        whatsappCloud: {
          ready: whatsappMissing.length === 0,
          missingVariables: whatsappMissing
        },
        googleCalendar: {
          ready: googleCalendarMissing.length === 0,
          missingVariables: googleCalendarMissing
        },
        n8n: {
          ready: n8nMissing.length === 0,
          missingVariables: n8nMissing
        },
        qdrant: {
          ready: qdrantMissing.length === 0,
          missingVariables: qdrantMissing
        }
      }
    };
  }
}
