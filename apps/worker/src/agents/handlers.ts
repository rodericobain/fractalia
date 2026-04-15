import { AgentJobPayload, AgentJobResult, AgentName } from '../contracts/agent-contracts';

type AgentHandler = (payload: AgentJobPayload['payload']) => Promise<AgentJobResult>;

const deterministicConfidence = (seed: string): number => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.min(0.99, Math.max(0.6, Math.abs(hash % 40) / 100 + 0.6));
};

const genericHandler = (agentName: AgentName): AgentHandler => {
  return async (payload) => ({
    nextAction: `processed_by_${agentName}`,
    confidence: deterministicConfidence(JSON.stringify(payload) + agentName),
    metadata: {
      processedAt: new Date().toISOString(),
      payloadKeys: Object.keys(payload)
    }
  });
};

export const agentHandlers: Record<AgentName, AgentHandler> = {
  LeadEnrichmentAgent: async (payload) => ({
    nextAction: 'lead_enriched',
    confidence: deterministicConfidence(`enrich-${JSON.stringify(payload)}`),
    metadata: {
      enrichedFields: ['region', 'dependency', 'estimatedSize']
    }
  }),
  LeadSegmentationAgent: genericHandler('LeadSegmentationAgent'),
  LeadScoringAgent: async (payload) => ({
    nextAction: 'score_updated',
    confidence: deterministicConfidence(`score-${JSON.stringify(payload)}`),
    metadata: {
      fit: 0.81,
      intent: 0.74,
      engagement: 0.68
    }
  }),
  MessagePersonalizationAgent: genericHandler('MessagePersonalizationAgent'),
  OutreachAgent: genericHandler('OutreachAgent'),
  ConversationAgent: genericHandler('ConversationAgent'),
  QualificationAgent: genericHandler('QualificationAgent'),
  MeetingSchedulerAgent: genericHandler('MeetingSchedulerAgent'),
  HandoffAgent: genericHandler('HandoffAgent'),
  ReactivationAgent: genericHandler('ReactivationAgent'),
  AnalyticsInsightAgent: genericHandler('AnalyticsInsightAgent')
};
