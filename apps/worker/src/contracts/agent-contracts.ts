export const AGENT_NAMES = [
  'LeadEnrichmentAgent',
  'LeadSegmentationAgent',
  'LeadScoringAgent',
  'MessagePersonalizationAgent',
  'OutreachAgent',
  'ConversationAgent',
  'QualificationAgent',
  'MeetingSchedulerAgent',
  'HandoffAgent',
  'ReactivationAgent',
  'AnalyticsInsightAgent'
] as const;

export type AgentName = (typeof AGENT_NAMES)[number];

export interface AgentJobPayload {
  agentName: AgentName;
  idempotencyKey: string;
  payload: Record<string, unknown>;
}

export interface AgentJobResult extends Record<string, unknown> {
  nextAction: string;
  confidence: number;
  metadata?: Record<string, unknown>;
}
