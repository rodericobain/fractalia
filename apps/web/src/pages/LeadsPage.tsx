import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../api';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';
import { useApiData } from '../hooks/useApiData';

interface LeadsPageProps {
  token: string;
}

interface Lead {
  id: string;
  firstName: string;
  lastName?: string;
  role?: string;
  email?: string;
  phone?: string;
  leadStatus: string;
  score: string;
  source: string;
  organization?: { name: string };
}

export function LeadsPage({ token }: LeadsPageProps) {
  const { data, loading, error, reload } = useApiData<Lead[]>('/leads', token);
  const location = useLocation();
  const [form, setForm] = useState({ firstName: '', email: '', phone: '', organizationName: '' });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [localQuery, setLocalQuery] = useState(
    new URLSearchParams(location.search).get('q')?.toLowerCase() ?? ''
  );

  const filteredLeads = (data ?? []).filter((lead) => {
    const fullText = `${lead.firstName} ${lead.lastName ?? ''} ${lead.email ?? ''} ${lead.organization?.name ?? ''}`
      .toLowerCase()
      .trim();
    const matchesQuery = localQuery.length === 0 || fullText.includes(localQuery);
    const matchesStatus = statusFilter === 'all' || lead.leadStatus === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const createLead = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest('/leads', 'POST', form, token);
    setForm({ firstName: '', email: '', phone: '', organizationName: '' });
    setFeedback('Lead creado correctamente');
    await reload();
  };

  const importFile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.querySelector('input[type="file"]') as HTMLInputElement;
    if (!input.files?.length) return;

    const formData = new FormData();
    formData.append('file', input.files[0]);

    await apiRequest('/leads/import', 'POST', formData, token, true);
    setFeedback('Importación ejecutada');
    input.value = '';
    await reload();
  };

  return (
    <Panel
      title="Leads"
      subtitle="Importación, deduplicación y gestión comercial"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      <div className="split-grid">
        <form className="inline-form" onSubmit={createLead}>
          <h3>Nuevo Lead</h3>
          <input
            placeholder="Nombre"
            value={form.firstName}
            onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
            required
          />
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
          <input
            placeholder="Teléfono"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          />
          <input
            placeholder="Organización"
            value={form.organizationName}
            onChange={(e) => setForm((prev) => ({ ...prev, organizationName: e.target.value }))}
          />
          <button type="submit">Crear Lead</button>
        </form>

        <form className="inline-form" onSubmit={importFile}>
          <h3>Importar CSV/XLSX</h3>
          <input type="file" accept=".csv,.xlsx" required />
          <button type="submit">Importar Archivo</button>
        </form>
      </div>

      <div className="toolbar-row">
        <input
          placeholder="Filtrar por nombre, colegio o email..."
          value={localQuery}
          onChange={(event) => setLocalQuery(event.target.value.toLowerCase())}
        />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">Todos los estados</option>
          {[...new Set((data ?? []).map((lead) => lead.leadStatus))].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {data?.length ? (
        <div className="summary-strip">
          <span>Total: {data.length}</span>
          <span>Filtrados: {filteredLeads.length}</span>
          <span>Calificados: {data.filter((lead) => lead.leadStatus === 'qualified').length}</span>
          <span>Con reunión: {data.filter((lead) => lead.leadStatus === 'meeting_scheduled').length}</span>
        </div>
      ) : null}

      {feedback ? <div className="success-box">{feedback}</div> : null}
      {loading ? <p>Cargando leads...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin leads" description="Carga un CSV/XLSX o crea leads manualmente." />
      ) : null}

      {data && data.length > 0 ? (
        <div className="table-shell">
          <table className="table-compact">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Rol</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Colegio</th>
                <th>Estado</th>
                <th>Score</th>
                <th>Fuente</th>
                <th>Trazabilidad</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id}>
                  <td>{`${lead.firstName} ${lead.lastName ?? ''}`.trim()}</td>
                  <td>{lead.role ?? '-'}</td>
                  <td>{lead.email ?? '-'}</td>
                  <td>{lead.phone ?? '-'}</td>
                  <td>{lead.organization?.name ?? '-'}</td>
                  <td>
                    <span className="badge">{lead.leadStatus}</span>
                  </td>
                  <td>{lead.score}</td>
                  <td>{lead.source}</td>
                  <td>
                    <Link to={`/observability?leadId=${lead.id}`}>Ver trace</Link>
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
