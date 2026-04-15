import { Panel } from '../components/Panel';
import { useApiData } from '../hooks/useApiData';

interface SettingsPageProps {
  token: string;
}

interface SettingsData {
  appName: string;
  locale: string;
  timezone: string;
  providers: Record<string, string>;
  limits: Record<string, number>;
  activationReadiness: Record<string, { ready: boolean; missingVariables: string[] }>;
}

export function SettingsPage({ token }: SettingsPageProps) {
  const { data, loading, error, reload } = useApiData<SettingsData>('/settings', token);

  return (
    <Panel
      title="Configuración"
      subtitle="Parámetros operativos e integraciones activas"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      {loading ? <p>Cargando configuración...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {data ? (
        <>
          <article className="inbox-item">
            <div>
              <h3>{data.appName}</h3>
              <p>
                Locale: {data.locale} | Timezone: {data.timezone}
              </p>
            </div>
            <div className="inbox-meta">
              {Object.entries(data.limits).map(([name, value]) => (
                <span key={name} className="badge">
                  {name}: {value}
                </span>
              ))}
            </div>
          </article>

          <h3>Providers</h3>
          <div className="table-shell">
            <table className="table-compact">
              <thead>
                <tr>
                  <th>Integración</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.providers).map(([name, value]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>
                      <span className="badge">{value}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>Readiness de Integraciones</h3>
          <div className="table-shell">
            <table className="table-compact">
              <thead>
                <tr>
                  <th>Integración</th>
                  <th>Ready</th>
                  <th>Variables faltantes</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.activationReadiness).map(([integration, readiness]) => (
                  <tr key={integration}>
                    <td>{integration}</td>
                    <td>
                      <span className={`badge ${readiness.ready ? 'badge-success' : 'badge-warning'}`}>
                        {readiness.ready ? 'sí' : 'no'}
                      </span>
                    </td>
                    <td>{readiness.missingVariables.length ? readiness.missingVariables.join(', ') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </Panel>
  );
}
