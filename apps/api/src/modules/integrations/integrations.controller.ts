import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { IntegrationsService } from './integrations.service';

@Controller('integrations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Post('email/send')
  @Roles('admin', 'manager', 'agent')
  sendEmail(@Body() payload: { to: string; subject: string; html: string }) {
    return this.integrationsService.sendEmail(payload.to, payload.subject, payload.html);
  }

  @Post('whatsapp/send')
  @Roles('admin', 'manager', 'agent')
  sendWhatsapp(@Body() payload: { to: string; text: string; correlationId?: string }) {
    return this.integrationsService.sendWhatsApp(payload.to, payload.text, payload.correlationId);
  }

  @Post('webhooks/whatsapp')
  @HttpCode(200)
  webhookWhatsapp(@Body() payload: unknown) {
    return { received: true, payload };
  }

  @Post('webhooks/email')
  @HttpCode(200)
  webhookEmail(@Body() payload: unknown) {
    return { received: true, payload };
  }
}
