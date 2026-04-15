import { AGENT_NAMES, AgentName } from './agents.constants';

interface AgentContract {
  input: {
    required: string[];
    optional: string[];
  };
  output: {
    required: string[];
    optional: string[];
  };
}

export const AGENT_CONTRACTS: Record<AgentName, AgentContract> = {
  LeadEnrichmentAgent: {
    input: { required: ['leadId'], optional: ['organizationId', 'source'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  LeadSegmentationAgent: {
    input: { required: ['leadId'], optional: ['region', 'score'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  LeadScoringAgent: {
    input: { required: ['leadId'], optional: ['behaviorSignals'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  MessagePersonalizationAgent: {
    input: { required: ['leadId', 'channel'], optional: ['intent', 'objection'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  OutreachAgent: {
    input: { required: ['campaignId'], optional: ['leadId', 'channel'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  ConversationAgent: {
    input: { required: ['conversationId'], optional: ['message', 'channel'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  QualificationAgent: {
    input: { required: ['conversationId'], optional: ['leadId'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  MeetingSchedulerAgent: {
    input: { required: ['leadId'], optional: ['conversationId', 'preferredSlots'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  HandoffAgent: {
    input: { required: ['conversationId', 'reason'], optional: ['leadId'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  ReactivationAgent: {
    input: { required: ['leadId'], optional: ['lastInteractionAt'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  },
  AnalyticsInsightAgent: {
    input: { required: ['campaignId'], optional: ['dateFrom', 'dateTo'] },
    output: { required: ['nextAction', 'confidence'], optional: ['metadata'] }
  }
};

export const getMissingContractFields = (
  agentName: AgentName,
  payload: Record<string, unknown>
): string[] => {
  const contract = AGENT_CONTRACTS[agentName];
  return contract.input.required.filter((field) => payload[field] === undefined || payload[field] === null);
};

export const listAgentContracts = () =>
  AGENT_NAMES.map((agentName) => ({
    agentName,
    ...AGENT_CONTRACTS[agentName]
  }));
