import { FormEvent, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiRequest } from '../api';
import { Panel } from '../components/Panel';
import { useApiData } from '../hooks/useApiData';

interface ObservabilityPageProps {
  token: string;
}

interface ObsOverview {
  auditEvents: number;
  agentRuns: number;
  failedRuns: number;
  messages: number;
  timestamp: string;
}

interface AuditEvent {
  id: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  createdAt: string;
}

interface TraceResponse {
  auditEvents?: AuditEvent[];
  messages?: Array<{ id: string; status: string; channel: string; createdAt: string }>;
  meetings?: Array<{ id: string; status: string; startAt: string }>;
  agentRuns?: Array<{ id: string; agentName: string; status: string; createdAt: string }>;
}

export function ObservabilityPage({ token }: ObservabilityPageProps) {
  const location = useLocation();
  const defaultLeadId = useMemo(() => new URLSearchParams(location.search).get('leadId') ?? '', [location.search]);
  const defaultCampaignId = useMemo(
    () => new URLSearchParams(location.search).get('campaignId') ?? '',
    [location.search]
  );

  const [leadId, setLeadId] = useState(defaultLeadId);
  const [campaignId, setCampaignId] = useState(defaultCampaignId);
  const [traceData, setTraceData] = useState<TraceResponse | null>(null);
  const [traceError, setTraceError] = useState<string | null>(null);
  const [traceLoading, setTraceLoading] = useState(false);

  const overview = useApiData<ObsOverview>('/observability/overview', token);
  const auditEvents = useApiData<AuditEvent[]>('/audit-events?limit=20', token);

  const searchLeadTrace = async (event: FormEvent) => {
    event.preventDefault();
    if (!leadId.trim()) return;

    setTraceLoading(true);
    setTraceError(null);
    try {
      const response = await apiRequest<TraceResponse>(`/audit-events/trace/lead/${leadId.trim()}`, 'GET', undefined, token);
      setTraceData(response);
    } catch (error) {
      setTraceError(error instanceof Error ? error.message : 'No se pudo obtener trazabilidad por lead');
    } finally {
      setTraceLoading(false);
    }
  };

  const searchCampaignTrace = async (event: FormEvent) => {
    event.preventDefault();
    if (!campaignId.trim()) return;

    setTraceLoading(true);
    setTraceError(null);
    try {
      const response = await apiRequest<TraceResponse>(
        `/audit-events/trace/campaign/${campaignId.trim()}`,
        'GET',
        undefined,
        token
      );
      setTraceData(response);
    } catch (error) {
      setTraceError(error instanceof Error ? error.message : 'No se pudo obtener trazabilidad por campaña');
    } finally {
      setTraceLoading(false);
    }
  };

  return (
    <div className="stack-layout">
      <Panel title="Observabilidad" subtitle="Salud operativa, trazabilidad y eventos críticos">
        <div className="panel-actions-inline">
          <button className="secondary" onClick={() => overview.reload()}>
            Actualizar overview
          </button>
          <button className="secondary" onClick={() => auditEvents.reload()}>
            Actualizar audit trail
          </button>
        </div>

        {overview.loading ? <p>Cargando observabilidad...</p> : null}
        {overview.error ? <div className="error-box">{overview.error}</div> : null}

        {overview.data ? (
          <div className="summary-strip">
            <span>Audit events: {overview.data.auditEvents}</span>
            <span>Agent runs: {overview.data.agentRuns}</span>
            <span>Fallidos: {overview.data.failedRuns}</span>
            <span>Mensajes: {overview.data.messages}</span>
          </div>
        ) : null}
      </Panel>

      <Panel title="Búsqueda de trazabilidad" subtitle="Consulta por Lead ID o Campaign ID">
        <div className="split-grid">
          <form className="inline-form" onSubmit={searchLeadTrace}>
            <h3>Trazabilidad por lead</h3>
            <input
              value={leadId}
              onChange={(event) => setLeadId(event.target.value)}
              placeholder="UUID lead"
            />
            <button type="submit">Buscar lead</button>
          </form>

          <form className="inline-form" onSubmit={searchCampaignTrace}>
            <h3>Trazabilidad por campaña</h3>
            <input
              value={campaignId}
              onChange={(event) => setCampaignId(event.target.value)}
              placeholder="UUID campaña"
            />
            <button type="submit">Buscar campaña</button>
          </form>
        </div>

        {traceLoading ? <p>Cargando trazabilidad...</p> : null}
        {traceError ? <div className="error-box">{traceError}</div> : null}

        {traceData ? (
          <div className="split-grid">
            <article className="inbox-item">
              <div>
                <h3>Audit events</h3>
                <p>{traceData.auditEvents?.length ?? 0} eventos</p>
              </div>
            </article>
            <article className="inbox-item">
              <div>
                <h3>Mensajes</h3>
                <p>{traceData.messages?.length ?? 0} mensajes</p>
              </div>
            </article>
            <article className="inbox-item">
              <div>
                <h3>Reuniones</h3>
                <p>{traceData.meetings?.length ?? 0} reuniones</p>
              </div>
            </article>
            <article className="inbox-item">
              <div>
                <h3>Subagentes</h3>
                <p>{traceData.agentRuns?.length ?? 0} ejecuciones</p>
              </div>
            </article>
          </div>
        ) : null}
      </Panel>

      <Panel title="Audit Trail" subtitle="Eventos recientes del sistema">
        {auditEvents.loading ? <p>Cargando auditoría...</p> : null}
        {auditEvents.error ? <div className="error-box">{auditEvents.error}</div> : null}

        {auditEvents.data?.map((event) => (
          <article key={event.id} className="inbox-item">
            <div>
              <h3>{event.eventType}</h3>
              <p>
                {event.aggregateType} / {event.aggregateId}
              </p>
            </div>
            <small>{new Date(event.createdAt).toLocaleString('es-CL')}</small>
          </article>
        ))}
      </Panel>
    </div>
  );
}
