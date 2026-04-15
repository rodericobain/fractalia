import { FormEvent, PropsWithChildren, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';

interface AppLayoutProps extends PropsWithChildren {
  onLogout: () => void;
  pendingAlerts: number;
}

export function AppLayout({ children, onLogout, pendingAlerts }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');

  const viewMeta: Record<string, { title: string; subtitle: string }> = {
    '/': { title: 'Dashboard', subtitle: 'Vista general del pipeline de ventas — últimas 4 semanas' },
    '/leads': { title: 'Leads', subtitle: 'Importación, deduplicación y gestión comercial' },
    '/organizations': { title: 'Organizaciones', subtitle: 'Ficha comercial por establecimiento' },
    '/campaigns': { title: 'Campañas', subtitle: 'Secuencias activas, límites diarios y rendimiento por paso' },
    '/templates': { title: 'Plantillas', subtitle: 'Versionado por canal, rol y objetivo comercial' },
    '/conversations': { title: 'Conversaciones', subtitle: 'Inbox omnicanal con contexto e intención detectada' },
    '/meetings': { title: 'Reuniones', subtitle: 'Agenda comercial y seguimiento de asistencia' },
    '/human-review': { title: 'Revisión Humana', subtitle: 'Cola de casos sensibles y override operativo' },
    '/knowledge': { title: 'Base de Conocimiento', subtitle: 'Documentos, playbooks y base para RAG' },
    '/observability': { title: 'Observabilidad', subtitle: 'Salud operativa, trazabilidad y auditoría' },
    '/settings': { title: 'Configuración', subtitle: 'Integraciones, readiness y parámetros de operación' }
  };

  const currentMeta = viewMeta[location.pathname] ?? {
    title: 'Agente Comercial Agéntico',
    subtitle: 'Operación comercial Fractal para colegios de Chile'
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!search.trim()) return;
    navigate(`/leads?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <form className="global-search" onSubmit={submitSearch}>
              <span className="global-search-icon" aria-hidden>
                ⌕
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar leads, colegios, conversaciones..."
              />
            </form>
          </div>
          <div className="topbar-right">
            <button className="notification-button" onClick={() => navigate('/human-review')}>
              Alertas
              {pendingAlerts > 0 ? <span className="notification-count">{pendingAlerts}</span> : null}
            </button>
            <button className="secondary" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        </header>
        <div className="page-heading">
          <h2>{currentMeta.title}</h2>
          <p>{currentMeta.subtitle}</p>
        </div>
        <div className="view-content">{children}</div>
      </main>
    </div>
  );
}
