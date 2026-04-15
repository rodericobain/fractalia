import { AgentName } from './agent-contracts';

interface AgentInputContract {
  required: string[];
  optional: string[];
}

export const AGENT_INPUT_CONTRACTS: Record<AgentName, AgentInputContract> = {
  LeadEnrichmentAgent: { required: ['leadId'], optional: ['organizationId', 'source'] },
  LeadSegmentationAgent: { required: ['leadId'], optional: ['region', 'score'] },
  LeadScoringAgent: { required: ['leadId'], optional: ['behaviorSignals'] },
  MessagePersonalizationAgent: { required: ['leadId', 'channel'], optional: ['intent', 'objection'] },
  OutreachAgent: { required: ['campaignId'], optional: ['leadId', 'channel'] },
  ConversationAgent: { required: ['conversationId'], optional: ['message', 'channel'] },
  QualificationAgent: { required: ['conversationId'], optional: ['leadId'] },
  MeetingSchedulerAgent: { required: ['leadId'], optional: ['conversationId', 'preferredSlots'] },
  HandoffAgent: { required: ['conversationId', 'reason'], optional: ['leadId'] },
  ReactivationAgent: { required: ['leadId'], optional: ['lastInteractionAt'] },
  AnalyticsInsightAgent: { required: ['campaignId'], optional: ['dateFrom', 'dateTo'] }
};

export const validateAgentPayload = (
  agentName: AgentName,
  payload: Record<string, unknown>
): string[] => {
  const contract = AGENT_INPUT_CONTRACTS[agentName];
  return contract.required.filter((field) => payload[field] === undefined || payload[field] === null);
};
