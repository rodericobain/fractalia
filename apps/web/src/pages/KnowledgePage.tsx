import { FormEvent, useState } from 'react';
import { apiRequest } from '../api';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface KnowledgePageProps {
  token: string;
}

interface KnowledgeDoc {
  id: string;
  title: string;
  status: string;
  sourceType: string;
  tags: string[];
  updatedAt: string;
}

export function KnowledgePage({ token }: KnowledgePageProps) {
  const { data, loading, error, reload } = useApiData<KnowledgeDoc[]>('/knowledge/documents', token);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const createDocument = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest(
      '/knowledge/documents',
      'POST',
      {
        title,
        content,
        status: 'active',
        sourceType: 'playbook',
        tags: ['operativo']
      },
      token
    );
    setTitle('');
    setContent('');
    await reload();
  };

  return (
    <Panel
      title="Base de Conocimiento"
      subtitle="Documentos, playbooks, FAQs y chunks versionados"
      actions={
        <button className="secondary" onClick={() => reload()}>
          Actualizar
        </button>
      }
    >
      <form className="inline-form" onSubmit={createDocument}>
        <h3>Nuevo documento</h3>
        <input
          placeholder="Título del documento"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        <textarea
          placeholder="Contenido base para chunking y RAG..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
          required
        />
        <button type="submit">Guardar documento</button>
      </form>

      {loading ? <p>Cargando base de conocimiento...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin documentos" description="Ingresa contenido comercial aprobado para RAG." />
      ) : null}

      {data?.length ? (
        <div className="summary-strip">
          <span>Total documentos: {data.length}</span>
          <span>Activos: {data.filter((doc) => doc.status === 'active').length}</span>
          <span>FAQ/Playbooks: {data.filter((doc) => doc.sourceType !== 'manual').length}</span>
        </div>
      ) : null}

      {data?.map((doc) => (
        <article key={doc.id} className="inbox-item">
          <div>
            <h3>{doc.title}</h3>
            <p>
              Fuente: {doc.sourceType} | Actualizado: {new Date(doc.updatedAt).toLocaleString('es-CL')}
            </p>
            <p>{doc.tags.length ? doc.tags.join(', ') : 'Sin tags'}</p>
          </div>
          <span className="badge">{doc.status}</span>
        </article>
      ))}
    </Panel>
  );
}
