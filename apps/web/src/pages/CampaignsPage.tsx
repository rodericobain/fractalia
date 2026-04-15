import { useMemo, useState } from 'react';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';
import { Link } from 'react-router-dom';

interface CampaignsPageProps {
  token: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  dailyLimit: number;
  steps: Array<{ id: string; stepOrder: number; channel: string; delayHours: number }>;
}

export function CampaignsPage({ token }: CampaignsPageProps) {
  const { data, loading, error, reload } = useApiData<Campaign[]>('/campaigns', token);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'draft'>('all');
  const [query, setQuery] = useState('');

  const filteredCampaigns = useMemo(
    () =>
      (data ?? []).filter((campaign) => {
        const statusMatch = statusFilter === 'all' || campaign.status === statusFilter;
        const queryMatch = campaign.name.toLowerCase().includes(query.toLowerCase());
        return statusMatch && queryMatch;
      }),
    [data, statusFilter, query]
  );

  return (
    <Panel
      title="Campañas"
      subtitle="Secuencias, límites diarios y performance por paso"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      {loading ? <p>Cargando campañas...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}
      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin campañas" description="Crea una campaña segmentada para iniciar outreach." />
      ) : null}

      {data?.length ? (
        <>
          <div className="toolbar-row">
            <div className="tabs">
              {[
                { label: 'Todas', value: 'all' },
                { label: 'Activas', value: 'active' },
                { label: 'Pausadas', value: 'paused' },
                { label: 'Borrador', value: 'draft' }
              ].map((item) => (
                <button
                  key={item.value}
                  className={`tab-button ${statusFilter === item.value ? 'active' : ''}`}
                  onClick={() => setStatusFilter(item.value as typeof statusFilter)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar campaña..." />
          </div>

          <div className="summary-strip">
            <span>Activas: {data.filter((campaign) => campaign.status === 'active').length}</span>
            <span>Pausadas: {data.filter((campaign) => campaign.status === 'paused').length}</span>
            <span>Borrador: {data.filter((campaign) => campaign.status === 'draft').length}</span>
            <span>Total pasos: {data.reduce((sum, campaign) => sum + campaign.steps.length, 0)}</span>
            <span>Filtradas: {filteredCampaigns.length}</span>
          </div>
        </>
      ) : null}

      {filteredCampaigns.length === 0 && data?.length ? (
        <EmptyState title="Sin resultados" description="Ajusta los filtros de estado o búsqueda." />
      ) : null}

      {filteredCampaigns.map((campaign) => (
        <article key={campaign.id} className="timeline-card">
          <div className="timeline-head">
            <h3>{campaign.name}</h3>
            <span className="badge">{campaign.status}</span>
          </div>
          <p>Límite diario: {campaign.dailyLimit} contactos</p>
          <p>
            <Link to={`/observability?campaignId=${campaign.id}`}>Ver trazabilidad campaña</Link>
          </p>
          <div className="timeline-steps">
            {campaign.steps.map((step) => (
              <div key={step.id} className="timeline-step">
                <strong>Paso {step.stepOrder}</strong>
                <span>{step.channel}</span>
                <span>+{step.delayHours}h</span>
              </div>
            ))}
          </div>
        </article>
      ))}
    </Panel>
  );
}
