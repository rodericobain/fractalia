import { useState } from 'react';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface TemplatesPageProps {
  token: string;
}

interface Template {
  id: string;
  name: string;
  channel: string;
  role: string;
  objective: string;
  version: number;
  status: string;
  preview?: string;
}

export function TemplatesPage({ token }: TemplatesPageProps) {
  const { data, loading, error } = useApiData<Template[]>('/templates', token);
  const [channelFilter, setChannelFilter] = useState('all');
  const [query, setQuery] = useState('');
  const filteredTemplates = (data ?? []).filter((template) => {
    const matchesChannel = channelFilter === 'all' || template.channel === channelFilter;
    const matchesQuery = `${template.name} ${template.role} ${template.objective}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesChannel && matchesQuery;
  });

  return (
    <Panel title="Plantillas" subtitle="Versionado por canal, rol y objetivo">
      {loading ? <p>Cargando plantillas...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}
      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin plantillas" description="Define plantillas para email y WhatsApp." />
      ) : null}

      <div className="toolbar-row">
        <input
          placeholder="Buscar por nombre, rol u objetivo..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value)}>
          <option value="all">Todos los canales</option>
          {[...new Set((data ?? []).map((template) => template.channel))].map((channel) => (
            <option key={channel} value={channel}>
              {channel}
            </option>
          ))}
        </select>
      </div>

      {data?.length ? (
        <div className="summary-strip">
          <span>Activas: {data.filter((template) => template.status === 'active').length}</span>
          <span>Borrador: {data.filter((template) => template.status === 'draft').length}</span>
          <span>Filtradas: {filteredTemplates.length}</span>
        </div>
      ) : null}

      {filteredTemplates.length === 0 && data?.length ? (
        <EmptyState title="Sin resultados" description="No hay plantillas para ese filtro." />
      ) : null}

      {filteredTemplates.map((template) => (
        <article key={template.id} className="inbox-item">
          <div>
            <h3>{template.name}</h3>
            <p>
              Canal: <strong>{template.channel}</strong> | Rol: <strong>{template.role}</strong> | Objetivo:{' '}
              <strong>{template.objective}</strong>
            </p>
            <p>{template.preview ?? 'Sin previsualización'}</p>
          </div>
          <div className="inbox-meta">
            <span className="badge">v{template.version}</span>
            <span className="badge">{template.status}</span>
          </div>
        </article>
      ))}
    </Panel>
  );
}
