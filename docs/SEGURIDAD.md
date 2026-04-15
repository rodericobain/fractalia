# Seguridad

## Controles implementados
- autenticación JWT (`/api/v1/auth/login`)
- autorización RBAC con roles (`admin`, `manager`, `agent`)
- validación DTO estricta (`whitelist`, `forbidNonWhitelisted`)
- rate limiting global (`THROTTLE_LIMIT_PER_MINUTE`)
- auditoría de eventos críticos (`audit_events`)
- idempotencia por `idempotencyKey` en subagentes y runs

## Secretos por entorno
Variables sensibles gestionadas por `.env`:
- `JWT_SECRET`
- `POSTGRES_PASSWORD`
- `RESEND_API_KEY`
- `WHATSAPP_ACCESS_TOKEN`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_ACCESS_TOKEN`

## Fallbacks de integración
- Email: `ResendEmailAdapter` si credenciales completas, si no `MockEmailAdapter`
- WhatsApp: `WhatsAppCloudAdapter` si credenciales completas, si no `NoopWhatsAppAdapter`
- Calendar: `GoogleCalendarAdapter`; sin `GOOGLE_ACCESS_TOKEN` usa fallback local controlado

## Recomendaciones siguientes
- rotación de secretos en vault
- HMAC de webhooks (email/whatsapp)
- MFA para usuarios admin
