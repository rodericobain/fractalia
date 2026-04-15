import { apiRequest } from '../api';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface HumanReviewPageProps {
  token: string;
}

interface HumanTask {
  id: string;
  type: string;
  priority: number;
  status: string;
  assignee?: string;
  createdAt: string;
}

export function HumanReviewPage({ token }: HumanReviewPageProps) {
  const { data, loading, error, reload } = useApiData<HumanTask[]>('/human-review/tasks', token);

  const assignToMe = async (taskId: string) => {
    await apiRequest(`/human-review/tasks/${taskId}/assign`, 'PATCH', { assignee: 'maria.reyes@fractal.cl' }, token);
    await reload();
  };

  const resolveTask = async (taskId: string, approved: boolean) => {
    await apiRequest(
      `/human-review/tasks/${taskId}/resolve`,
      'PATCH',
      {
        resolution: approved ? 'Aprobado desde bandeja operativa' : 'Rechazado por sensibilidad de mensaje',
        approved
      },
      token
    );
    await reload();
  };

  return (
    <Panel
      title="Revisión Humana"
      subtitle="Cola de tareas sensibles, overrides y escalamiento"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      {loading ? <p>Cargando cola humana...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin tareas pendientes" description="No hay casos escalados en este momento." />
      ) : null}

      {data?.length ? (
        <div className="summary-strip">
          <span>Pendientes: {data.filter((task) => task.status === 'pending').length}</span>
          <span>Asignadas: {data.filter((task) => task.status === 'assigned').length}</span>
          <span>Aprobadas: {data.filter((task) => task.status === 'approved').length}</span>
          <span>Rechazadas: {data.filter((task) => task.status === 'rejected').length}</span>
        </div>
      ) : null}

      {data?.map((task) => (
        <article key={task.id} className="inbox-item">
          <div>
            <h3>{task.type}</h3>
            <p>Creada: {new Date(task.createdAt).toLocaleString('es-CL')}</p>
            <p>Asignado: {task.assignee ?? 'Sin asignar'}</p>
          </div>
          <div className="inbox-meta">
            <span className="badge">Prioridad {task.priority}</span>
            <span className="badge">{task.status}</span>
            <button className="secondary" onClick={() => assignToMe(task.id)}>
              Asignarme
            </button>
            <button onClick={() => resolveTask(task.id, true)}>Aprobar</button>
            <button className="secondary" onClick={() => resolveTask(task.id, false)}>
              Rechazar
            </button>
          </div>
        </article>
      ))}
    </Panel>
  );
}
