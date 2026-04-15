import { FormEvent, useState } from 'react';
import { apiRequest } from '../api';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';
import { useApiData } from '../hooks/useApiData';

interface OrganizationsPageProps {
  token: string;
}

interface Organization {
  id: string;
  name: string;
  region?: string;
  comuna?: string;
  dependency?: string;
  commercialStatus: string;
}

export function OrganizationsPage({ token }: OrganizationsPageProps) {
  const { data, loading, error, reload } = useApiData<Organization[]>('/organizations', token);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');

  const create = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest('/organizations', 'POST', { name }, token);
    setName('');
    await reload();
  };

  const filtered = (data ?? []).filter((org) =>
    `${org.name} ${org.region ?? ''} ${org.comuna ?? ''}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Panel
      title="Organizaciones / Colegios"
      subtitle="Ficha comercial por establecimiento"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      <div className="split-grid">
        <form className="inline-form" onSubmit={create}>
          <h3>Nueva organización</h3>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre colegio" required />
          <button type="submit">Crear</button>
        </form>

        <div className="inline-form">
          <h3>Filtro operacional</h3>
          <input
            placeholder="Buscar por colegio, región o comuna..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      {data?.length ? (
        <div className="summary-strip">
          <span>Total colegios: {data.length}</span>
          <span>Filtrados: {filtered.length}</span>
          <span>En negociación: {data.filter((org) => org.commercialStatus === 'negotiation').length}</span>
        </div>
      ) : null}

      {loading ? <p>Cargando organizaciones...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin organizaciones" description="Crea la primera ficha de colegio." />
      ) : null}

      {data && data.length > 0 ? (
        <div className="table-shell">
          <table className="table-compact">
            <thead>
              <tr>
                <th>Colegio</th>
                <th>Región</th>
                <th>Comuna</th>
                <th>Dependencia</th>
                <th>Estado comercial</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((org) => (
                <tr key={org.id}>
                  <td>{org.name}</td>
                  <td>{org.region ?? '-'}</td>
                  <td>{org.comuna ?? '-'}</td>
                  <td>{org.dependency ?? '-'}</td>
                  <td>
                    <span className="badge">{org.commercialStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </Panel>
  );
}
