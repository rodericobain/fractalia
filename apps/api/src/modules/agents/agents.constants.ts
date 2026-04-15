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
