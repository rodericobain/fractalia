import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface DashboardPageProps {
  token: string;
}

interface DashboardOverview {
  kpis: {
    leadsImported: number;
    leadsContacted: number;
    leadsQualified: number;
    conversations: number;
    messages: number;
    meetingsScheduled: number;
    meetingsDone: number;
    campaigns: number;
    humanTasksPending: number;
    responseRate: number;
    meetingRate: number;
  };
  funnel: Array<{ stage: string; value: number; ratio: number }>;
  channelPerformance: Array<{ channel: string; outbound: number; inbound: number }>;
  regionDistribution: Array<{ region: string; count: number }>;
  recentActivity: Array<{ id: string; title: string; subtitle: string; timestamp: string }>;
  agentStatus: Array<{
    agentName: string;
    queueDepth: number;
    successes: number;
    failures: number;
    health: 'activo' | 'pausado';
  }>;
}

const formatNumber = (value: number) => new Intl.NumberFormat('es-CL').format(value);

export function DashboardPage({ token }: DashboardPageProps) {
  const { data, loading, error, reload } = useApiData<DashboardOverview>('/analytics/overview', token);

  const kpis = data?.kpis;
  const channelMax = data
    ? Math.max(...data.channelPerformance.map((channel) => Math.max(channel.outbound, channel.inbound, 1)), 1)
    : 1;

  const regionPalette = ['#2f66de', '#16b7aa', '#f59e0b', '#a855f7', '#64748b', '#ef4444'];
  const regionTotal = data?.regionDistribution.reduce((acc, item) => acc + item.count, 0) ?? 0;
  const regionSegments = (data?.regionDistribution ?? []).map((region, index) => ({
    ...region,
    color: regionPalette[index % regionPalette.length],
    percentage: regionTotal > 0 ? (region.count / regionTotal) * 100 : 0
  }));

  const regionConicGradient = (() => {
    if (!regionSegments.length || regionTotal === 0) {
      return 'conic-gradient(#d0d5dd 0deg 360deg)';
    }

    let current = 0;
    const parts = regionSegments.map((segment) => {
      const start = current;
      const end = current + segment.percentage * 3.6;
      current = end;
      return `${segment.color} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${parts.join(', ')})`;
  })();

  const kpiCards = kpis
    ? [
        {
          label: 'Leads importados',
          value: formatNumber(kpis.leadsImported),
          trend: `+${kpis.leadsContacted > 0 ? Math.round((kpis.leadsContacted / Math.max(kpis.leadsImported, 1)) * 100) : 0}% vs mes anterior`,
          icon: 'LI',
          tone: 'up'
        },
        {
          label: 'Contactados',
          value: formatNumber(kpis.leadsContacted),
          trend: `${kpis.responseRate.toFixed(1)}% tasa respuesta`,
          icon: 'CT',
          tone: 'up'
        },
        {
          label: 'Tasa respuesta',
          value: `${kpis.responseRate.toFixed(1)}%`,
          trend: `${kpis.messages} mensajes procesados`,
          icon: 'TR',
          tone: 'up'
        },
        {
          label: 'Reuniones agendadas',
          value: formatNumber(kpis.meetingsScheduled),
          trend: `+${kpis.meetingRate.toFixed(1)}% conversión`,
          icon: 'RA',
          tone: 'up'
        },
        {
          label: 'Reuniones realizadas',
          value: formatNumber(kpis.meetingsDone),
          trend: `${kpis.meetingsScheduled > 0 ? ((kpis.meetingsDone / kpis.meetingsScheduled) * 100).toFixed(1) : '0.0'}% asistencia`,
          icon: 'RR',
          tone: 'neutral'
        },
        {
          label: 'Leads calientes',
          value: formatNumber(kpis.leadsQualified),
          trend: `${kpis.humanTasksPending} en revisión humana`,
          icon: 'LC',
          tone: kpis.humanTasksPending > 0 ? 'down' : 'up'
        }
      ]
    : [];

  return (
    <div className="stack-layout">
      <Panel
        title="Dashboard"
        subtitle="Vista general del pipeline de ventas - últimas 4 semanas"
        actions={
          <button className="secondary" onClick={() => reload()}>
            Actualizar
          </button>
        }
      >
        {loading ? <p>Cargando métricas...</p> : null}
        {error ? <div className="error-box">{error}</div> : null}
        {!loading && !error && !data ? (
          <EmptyState
            title="Sin datos aún"
            description="Ejecuta importación de leads, campañas y subagentes para poblar el dashboard."
          />
        ) : null}

        {kpiCards.length > 0 ? (
          <div className="kpi-grid">
            {kpiCards.map((card) => (
              <article key={card.label} className="kpi-card">
                <div className="kpi-card-head">
                  <h4>{card.label}</h4>
                  <span className="kpi-icon">{card.icon}</span>
                </div>
                <p>{card.value}</p>
                <span className={`kpi-trend ${card.tone}`}>{card.trend}</span>
              </article>
            ))}
          </div>
        ) : null}
      </Panel>

      {data ? (
        <div className="dashboard-main-grid">
          <Panel title="Embudo de conversión" subtitle="Evolución por etapa del pipeline comercial">
            <div className="funnel-list">
              {data.funnel.map((item) => (
                <div key={item.stage} className="funnel-row">
                  <div className="funnel-meta">
                    <span>{item.stage}</span>
                    <strong>{formatNumber(item.value)}</strong>
                  </div>
                  <div className="funnel-track">
                    <div className="funnel-fill" style={{ width: `${Math.max(5, item.ratio * 100)}%` }} />
                  </div>
                  <small>{(item.ratio * 100).toFixed(0)}%</small>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Estado de subagentes" subtitle="Salud y carga de ejecución por agente">
            <div className="agent-status-list">
              {data.agentStatus.map((agent) => (
                <article key={agent.agentName} className="agent-row">
                  <div>
                    <h4>{agent.agentName}</h4>
                    <p>{agent.queueDepth} en cola</p>
                  </div>
                  <div className="agent-row-right">
                    <small>
                      {agent.successes} ok / {agent.failures} fail
                    </small>
                    <span className={`badge ${agent.health === 'activo' ? 'badge-success' : 'badge-warning'}`}>
                      {agent.health}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      ) : null}

      {data ? (
        <div className="dashboard-lower-grid">
          <Panel title="Rendimiento por canal" subtitle="Mensajes salientes y entrantes por canal">
            <div className="channel-chart">
              {data.channelPerformance.map((channel) => (
                <div key={channel.channel} className="channel-group">
                  <div className="channel-bars">
                    <div className="channel-bar outbound" style={{ height: `${Math.max(6, (channel.outbound / channelMax) * 100)}%` }}>
                      <small>{formatNumber(channel.outbound)}</small>
                    </div>
                    <div className="channel-bar inbound" style={{ height: `${Math.max(6, (channel.inbound / channelMax) * 100)}%` }}>
                      <small>{formatNumber(channel.inbound)}</small>
                    </div>
                  </div>
                  <strong>{channel.channel}</strong>
                </div>
              ))}
            </div>
            <div className="chart-legend">
              <span>
                <i className="legend-dot outbound" /> Outbound
              </span>
              <span>
                <i className="legend-dot inbound" /> Inbound
              </span>
            </div>
          </Panel>

          <Panel title="Distribución por región" subtitle="Concentración de leads por zona">
            <div className="region-donut-wrap">
              <div className="region-donut" style={{ background: regionConicGradient }} />
              <div className="region-list">
                {regionSegments.map((region) => (
                  <div key={region.region} className="region-row">
                    <span>
                      <i className="legend-dot" style={{ background: region.color }} />
                      {region.region}
                    </span>
                    <strong>{formatNumber(region.count)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </Panel>

          <Panel title="Actividad reciente" subtitle="Eventos de auditoría recientes">
            <div className="activity-list">
              {data.recentActivity.map((activity) => (
                <article key={activity.id} className="activity-row">
                  <div className="activity-dot" />
                  <div>
                    <h4>{activity.title}</h4>
                    <p>{activity.subtitle}</p>
                    <small>{new Date(activity.timestamp).toLocaleString('es-CL')}</small>
                  </div>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}
