import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', short: 'DS' },
  { to: '/leads', label: 'Leads', short: 'LD' },
  { to: '/organizations', label: 'Organizaciones', short: 'OR' },
  { to: '/campaigns', label: 'Campañas', short: 'CP' },
  { to: '/templates', label: 'Plantillas', short: 'PL' },
  { to: '/conversations', label: 'Conversaciones', short: 'CV' },
  { to: '/meetings', label: 'Reuniones', short: 'RE' },
  { to: '/human-review', label: 'Revisión Humana', short: 'RH' },
  { to: '/knowledge', label: 'Base de Conocimiento', short: 'KB' },
  { to: '/observability', label: 'Observabilidad', short: 'OB' },
  { to: '/settings', label: 'Configuración', short: 'CF' }
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">F</div>
        <div>
          <h1>Fractal</h1>
          <p>Sales Ops Hub</p>
        </div>
        <button className="sidebar-collapse" type="button" aria-label="Colapsar menú">
          &lt;
        </button>
      </div>
      <nav>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-item-content">
              <span className="nav-item-icon">{item.short}</span>
              <span>{item.label}</span>
            </span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="avatar">MR</div>
        <div>
          <strong>María Reyes</strong>
          <p>Operaciones</p>
        </div>
      </div>
    </aside>
  );
}
