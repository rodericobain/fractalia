import { useState } from 'react';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface MeetingsPageProps {
  token: string;
}

interface Meeting {
  id: string;
  status: string;
  startAt: string;
  endAt: string;
  timezone: string;
  googleMeetLink?: string;
  contact: { firstName: string; lastName?: string };
  organization?: { name: string };
}

export function MeetingsPage({ token }: MeetingsPageProps) {
  const { data, loading, error, reload } = useApiData<Meeting[]>('/meetings', token);
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredMeetings = (data ?? []).filter(
    (meeting) => statusFilter === 'all' || meeting.status === statusFilter
  );

  return (
    <Panel
      title="Reuniones"
      subtitle="Agenda comercial, reprogramación y no-show"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      {loading ? <p>Cargando reuniones...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin reuniones" description="Cuando un lead califique, aparecerá aquí su agenda." />
      ) : null}

      {data?.length ? (
        <>
          <div className="toolbar-row">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">Todos los estados</option>
              {[...new Set(data.map((meeting) => meeting.status))].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div className="summary-strip">
            <span>Programadas: {data.filter((meeting) => meeting.status === 'scheduled').length}</span>
            <span>Completadas: {data.filter((meeting) => meeting.status === 'completed').length}</span>
            <span>Canceladas: {data.filter((meeting) => meeting.status === 'cancelled').length}</span>
            <span>No-show: {data.filter((meeting) => meeting.status === 'no_show').length}</span>
          </div>
        </>
      ) : null}

      {filteredMeetings.map((meeting) => (
        <article key={meeting.id} className="inbox-item">
          <div>
            <h3>
              {meeting.contact.firstName} {meeting.contact.lastName ?? ''}
            </h3>
            <p>{meeting.organization?.name ?? 'Sin organización asociada'}</p>
            <p>
              {new Date(meeting.startAt).toLocaleString('es-CL')} -{' '}
              {new Date(meeting.endAt).toLocaleString('es-CL')}
            </p>
            <p>{meeting.googleMeetLink ? <a href={meeting.googleMeetLink}>Abrir Meet</a> : 'Sin enlace Meet'}</p>
          </div>
          <span className="badge">{meeting.status}</span>
        </article>
      ))}

      {filteredMeetings.length === 0 && data?.length ? (
        <EmptyState title="Sin resultados" description="No hay reuniones para el estado seleccionado." />
      ) : null}
    </Panel>
  );
}
