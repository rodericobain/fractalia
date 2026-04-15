import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  AppEntities,
  CampaignEntity,
  CampaignStatus,
  CampaignStepEntity,
  CommunicationChannel,
  ContactEntity,
  ConversationEntity,
  ConversationStatus,
  KnowledgeDocumentEntity,
  KnowledgeDocumentStatus,
  LeadStatus,
  MeetingEntity,
  MeetingStatus,
  MessageDirection,
  MessageEntity,
  MessageStatus,
  OrganizationCommercialStatus,
  OrganizationEntity,
  PromptEntity,
  PromptStatus,
  TemplateChannel,
  TemplateEntity,
  TemplateStatus,
  UserEntity
} from '../entities';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST ?? 'localhost',
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  username: process.env.POSTGRES_USER ?? 'fractal',
  password: process.env.POSTGRES_PASSWORD ?? 'fractal_password',
  database: process.env.POSTGRES_DB ?? 'fractal_sales_ops',
  entities: AppEntities,
  synchronize: false
});

async function run(): Promise<void> {
  await dataSource.initialize();

  const userRepo = dataSource.getRepository(UserEntity);
  const orgRepo = dataSource.getRepository(OrganizationEntity);
  const contactRepo = dataSource.getRepository(ContactEntity);
  const templateRepo = dataSource.getRepository(TemplateEntity);
  const campaignRepo = dataSource.getRepository(CampaignEntity);
  const campaignStepRepo = dataSource.getRepository(CampaignStepEntity);
  const convoRepo = dataSource.getRepository(ConversationEntity);
  const msgRepo = dataSource.getRepository(MessageEntity);
  const meetingRepo = dataSource.getRepository(MeetingEntity);
  const knowledgeRepo = dataSource.getRepository(KnowledgeDocumentEntity);
  const promptRepo = dataSource.getRepository(PromptEntity);

  const adminEmail = 'admin@fractal.cl';
  const existingAdmin = await userRepo.findOne({ where: { email: adminEmail } });

  if (!existingAdmin) {
    const admin = userRepo.create({
      email: adminEmail,
      fullName: 'Admin Comercial Fractal',
      passwordHash: await bcrypt.hash('Fractal123!', 10),
      roles: ['admin', 'manager']
    });
    await userRepo.save(admin);
  }

  if ((await orgRepo.count()) > 0) {
    console.log('Seed ya aplicado.');
    await dataSource.destroy();
    return;
  }

  const organizations = await orgRepo.save([
    orgRepo.create({
      name: 'Colegio Bicentenario Los Andes',
      region: 'Valparaíso',
      comuna: 'Los Andes',
      dependency: 'Particular Subvencionado',
      website: 'https://colegiolosandes.cl',
      estimatedSize: 980,
      observations: 'Interés en reducir carga administrativa UTP',
      commercialStatus: OrganizationCommercialStatus.ENGAGED
    }),
    orgRepo.create({
      name: 'Liceo Técnico San Joaquín',
      region: 'Metropolitana',
      comuna: 'San Joaquín',
      dependency: 'Municipal',
      website: 'https://ltsa.cl',
      estimatedSize: 1250,
      observations: 'Dolor por cumplimiento normativo',
      commercialStatus: OrganizationCommercialStatus.QUALIFIED
    }),
    orgRepo.create({
      name: 'Colegio Puerto Varas Unido',
      region: 'Los Lagos',
      comuna: 'Puerto Varas',
      dependency: 'Particular Pagado',
      website: 'https://cpvu.cl',
      estimatedSize: 730,
      observations: 'Busca panel directivo unificado',
      commercialStatus: OrganizationCommercialStatus.NEW
    })
  ]);

  const contacts = await contactRepo.save([
    contactRepo.create({
      firstName: 'María',
      lastName: 'González',
      role: 'Directora',
      email: 'maria.gonzalez@colegiolosandes.cl',
      phone: '+56987654321',
      normalizedPhone: '+56987654321',
      source: 'feria-educacion-2026',
      leadStatus: LeadStatus.REPLIED,
      preferredChannel: CommunicationChannel.WHATSAPP,
      score: '88.50',
      organizationId: organizations[0].id,
      tags: ['directivo', 'alta-prioridad'],
      metadata: { regionCode: 'V' }
    }),
    contactRepo.create({
      firstName: 'Felipe',
      lastName: 'Rojas',
      role: 'Jefe UTP',
      email: 'felipe.rojas@ltsa.cl',
      phone: '+56976543210',
      normalizedPhone: '+56976543210',
      source: 'webinar-fractal',
      leadStatus: LeadStatus.CONTACTED,
      preferredChannel: CommunicationChannel.EMAIL,
      score: '74.10',
      organizationId: organizations[1].id,
      tags: ['utp'],
      metadata: { regionCode: 'RM' }
    }),
    contactRepo.create({
      firstName: 'Daniela',
      lastName: 'Muñoz',
      role: 'Sostenedora',
      email: 'daniela.munoz@cpvu.cl',
      phone: '+56965432109',
      normalizedPhone: '+56965432109',
      source: 'referido-cliente',
      leadStatus: LeadStatus.QUALIFIED,
      preferredChannel: CommunicationChannel.EMAIL,
      score: '91.20',
      organizationId: organizations[2].id,
      tags: ['sostenedor', 'decision-maker'],
      metadata: { regionCode: 'X' }
    })
  ]);

  const templates = await templateRepo.save([
    templateRepo.create({
      name: 'Primer Contacto Directora',
      channel: TemplateChannel.EMAIL,
      role: 'directora',
      objective: 'agendar_demo',
      version: 1,
      status: TemplateStatus.ACTIVE,
      content:
        'Hola {{firstName}}, vimos que {{organizationName}} busca mayor control académico. ¿Te acomoda una demo de 30 min esta semana?',
      variables: { firstName: 'string', organizationName: 'string' },
      preview: 'Hola María, vimos que Colegio Bicentenario...'
    }),
    templateRepo.create({
      name: 'Seguimiento WhatsApp UTP',
      channel: TemplateChannel.WHATSAPP,
      role: 'utp',
      objective: 'resolver_objecion',
      version: 2,
      status: TemplateStatus.ACTIVE,
      content:
        'Hola {{firstName}}, te comparto cómo Fractal automatiza carga académica y cumplimiento normativo. ¿Quieres ver casos de colegios similares?',
      variables: { firstName: 'string' },
      preview: 'Hola Felipe, te comparto cómo Fractal...'
    })
  ]);

  const campaign = await campaignRepo.save(
    campaignRepo.create({
      name: 'Campaña Apertura Año Escolar 2026',
      description: 'Secuencia omnicanal para leads directivos y UTP',
      segmentCriteria: { region: ['Metropolitana', 'Valparaíso'], minScore: 70 },
      status: CampaignStatus.ACTIVE,
      dailyLimit: 120,
      retryPolicy: { retries: 3, backoffSeconds: 120 },
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45)
    })
  );

  await campaignStepRepo.save([
    campaignStepRepo.create({
      campaignId: campaign.id,
      stepOrder: 1,
      channel: TemplateChannel.EMAIL,
      templateId: templates[0].id,
      delayHours: 0,
      active: true,
      metrics: { sent: 32, replies: 9 }
    }),
    campaignStepRepo.create({
      campaignId: campaign.id,
      stepOrder: 2,
      channel: TemplateChannel.WHATSAPP,
      templateId: templates[1].id,
      delayHours: 24,
      active: true,
      metrics: { sent: 20, replies: 7 }
    })
  ]);

  const conversation = await convoRepo.save(
    convoRepo.create({
      contactId: contacts[0].id,
      organizationId: organizations[0].id,
      campaignId: campaign.id,
      status: ConversationStatus.QUALIFIED,
      detectedIntent: 'agendar_demo',
      detectedObjection: 'tiempo_equipo_docente',
      sentiment: 'positivo',
      preferredChannel: CommunicationChannel.WHATSAPP,
      nextBestAction: 'Proponer 3 bloques de horario para demo',
      escalatedToHuman: false,
      lastMessageAt: new Date()
    })
  );

  await msgRepo.save([
    msgRepo.create({
      conversationId: conversation.id,
      direction: MessageDirection.OUTBOUND,
      channel: CommunicationChannel.EMAIL,
      content:
        'Hola María, ¿te sirve este jueves 10:00 para revisar cómo Fractal reduce carga administrativa?',
      status: MessageStatus.SENT,
      sentAt: new Date(Date.now() - 1000 * 60 * 45),
      metadata: { campaignStep: 1 }
    }),
    msgRepo.create({
      conversationId: conversation.id,
      direction: MessageDirection.INBOUND,
      channel: CommunicationChannel.WHATSAPP,
      content: 'Sí, jueves 10:00 me sirve. ¿Puede sumarse nuestra UTP?',
      status: MessageStatus.RECEIVED,
      receivedAt: new Date(Date.now() - 1000 * 60 * 15),
      metadata: { source: 'whatsapp_webhook' }
    })
  ]);

  await meetingRepo.save(
    meetingRepo.create({
      contactId: contacts[0].id,
      organizationId: organizations[0].id,
      conversationId: conversation.id,
      status: MeetingStatus.SCHEDULED,
      startAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      endAt: new Date(Date.now() + 1000 * 60 * 60 * 24 + 1000 * 60 * 30),
      timezone: 'America/Santiago',
      googleEventId: 'evt_demo_123',
      googleMeetLink: 'https://meet.google.com/abc-defg-hij',
      notes: 'Demo enfocada en libro de clases digital y UTP dashboard'
    })
  );

  await knowledgeRepo.save([
    knowledgeRepo.create({
      title: 'Playbook Objeciones Directivos',
      version: 1,
      status: KnowledgeDocumentStatus.ACTIVE,
      sourceType: 'playbook',
      content:
        'Objeción tiempo: enfatizar automatización de carga y reportes. Objeción costo: TCO versus horas administrativas.',
      tags: ['objeciones', 'directivos'],
      metadata: { owner: 'sales-enablement' }
    }),
    knowledgeRepo.create({
      title: 'FAQ Integración Normativa Chile',
      version: 3,
      status: KnowledgeDocumentStatus.ACTIVE,
      sourceType: 'faq',
      content:
        'Fractal soporta libro de clases digital, reportes para supervisión y trazabilidad de evaluaciones.',
      tags: ['faq', 'normativa'],
      metadata: { approvedBy: 'product' }
    })
  ]);

  await promptRepo.save([
    promptRepo.create({
      name: 'prompt_enriquecimiento',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_enrichment',
      objective: 'Enriquecer ficha comercial del lead',
      text: 'Analiza el lead {{lead}} y completa región, tamaño, madurez digital y señales de compra.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_segmentacion',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_segmentation',
      objective: 'Asignar segmento comercial',
      text: 'Clasifica el lead {{lead}} en segmento A/B/C según tamaño, cargo e intención.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_scoring',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_scoring',
      objective: 'Calcular score comercial',
      text: 'Calcula fit/intent/engagement score en escala 0-100 con justificación corta.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_personalizacion',
      version: 1,
      channel: TemplateChannel.WHATSAPP,
      targetRole: 'agent_personalization',
      objective: 'Personalizar mensaje saliente',
      text: 'Redacta mensaje breve orientado a agendar demo según cargo y objeción principal.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_analisis_respuesta',
      version: 1,
      channel: TemplateChannel.WHATSAPP,
      targetRole: 'agent_conversation',
      objective: 'Analizar respuesta entrante',
      text: 'Detecta intención, sentimiento y urgencia comercial en la respuesta del lead.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_intencion',
      version: 1,
      channel: TemplateChannel.WHATSAPP,
      targetRole: 'agent_intent_classifier',
      objective: 'Clasificar intención',
      text: 'Clasifica intención: agendar_demo, pedir_info, no_interes, derivar_humano.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_objeciones',
      version: 1,
      channel: TemplateChannel.WHATSAPP,
      targetRole: 'agent_objections',
      objective: 'Clasificar objeciones',
      text: 'Identifica objeción dominante: costo, tiempo, prioridad, comparativo, otro.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_next_best_action',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_nba',
      objective: 'Elegir siguiente mejor acción',
      text: 'Con base en contexto y etapa del funnel, determina la acción de mayor probabilidad de reunión.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_handoff_humano',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_handoff',
      objective: 'Escalar a ejecutivo humano',
      text: 'Resume contexto, riesgos y acción recomendada para traspaso a ejecutivo.',
      status: PromptStatus.ACTIVE
    }),
    promptRepo.create({
      name: 'prompt_reactivacion',
      version: 1,
      channel: TemplateChannel.EMAIL,
      targetRole: 'agent_reactivation',
      objective: 'Reactivar lead frío',
      text: 'Genera mensaje de reactivación con valor concreto y CTA de agenda.',
      status: PromptStatus.ACTIVE
    })
  ]);

  console.log('Seed aplicado correctamente.');
  await dataSource.destroy();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
