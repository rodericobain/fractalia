# Modelo de Datos

## Tablas
- organizations
- contacts
- lead_scores
- campaigns
- campaign_steps
- templates
- conversations
- messages
- meetings
- agent_runs
- knowledge_documents
- knowledge_chunks
- human_tasks
- audit_events
- prompts
- users

## Relaciones clave
- `contacts.organizationId -> organizations.id`
- `lead_scores.contactId -> contacts.id`
- `campaign_steps.campaignId -> campaigns.id`
- `campaign_steps.templateId -> templates.id`
- `conversations.contactId -> contacts.id`
- `conversations.campaignId -> campaigns.id`
- `messages.conversationId -> conversations.id`
- `meetings.contactId -> contacts.id`
- `knowledge_chunks.documentId -> knowledge_documents.id`

## Convenciones
- UUID por defecto
- timestamps (`createdAt`, `updatedAt`)
- soft delete (`deletedAt`) donde corresponde

## Migraciones
- `1713045600000-InitialSchema.ts`
- `1713045601000-OperationalIndexes.ts`

## Índices operativos
- estado/funnel (`contacts.leadStatus`, `campaigns.status`)
- trazabilidad (`audit_events.aggregateType/aggregateId`, `agent_runs.agentName/status`)
- consultas de conversación (`messages.conversationId, createdAt`)
