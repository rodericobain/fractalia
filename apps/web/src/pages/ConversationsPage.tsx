import { useMemo, useState } from 'react';
import { Panel } from '../components/Panel';
import { EmptyState } from '../components/EmptyState';
import { useApiData } from '../hooks/useApiData';

interface ConversationsPageProps {
  token: string;
}

interface Message {
  id: string;
  direction: string;
  channel: string;
  content: string;
  status: string;
}

interface Conversation {
  id: string;
  status: string;
  detectedIntent?: string;
  detectedObjection?: string;
  sentiment?: string;
  nextBestAction?: string;
  contact: { firstName: string; lastName?: string };
  messages: Message[];
}

export function ConversationsPage({ token }: ConversationsPageProps) {
  const { data, loading, error } = useApiData<Conversation[]>('/conversations', token);
  const [tab, setTab] = useState<'all' | 'open' | 'escalated' | 'closed'>('all');
  const [query, setQuery] = useState('');
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  const filteredConversations = useMemo(
    () =>
      (data ?? []).filter((conversation) => {
        const matchesTab = tab === 'all' || conversation.status === tab;
        const matchesQuery = `${conversation.contact.firstName} ${conversation.contact.lastName ?? ''} ${
          conversation.detectedIntent ?? ''
        }`
          .toLowerCase()
          .includes(query.toLowerCase());
        return matchesTab && matchesQuery;
      }),
    [data, query, tab]
  );

  const selectedConversation =
    filteredConversations.find((conversation) => conversation.id === selectedConversationId) ??
    filteredConversations[0];

  return (
    <Panel title="Conversaciones Omnicanal" subtitle="Inbox operacional, intención, objeciones y NBA">
      {loading ? <p>Cargando conversaciones...</p> : null}
      {error ? <div className="error-box">{error}</div> : null}

      {!loading && !error && (!data || data.length === 0) ? (
        <EmptyState title="Sin conversaciones" description="Inicia campañas para poblar la bandeja omnicanal." />
      ) : null}

      {data?.length ? (
        <>
          <div className="summary-strip">
            <span>Total: {data.length}</span>
            <span>Abiertas: {data.filter((conversation) => conversation.status === 'open').length}</span>
            <span>Escaladas: {data.filter((conversation) => conversation.status === 'escalated').length}</span>
            <span>Cerradas: {data.filter((conversation) => conversation.status === 'closed').length}</span>
            <span>Filtradas: {filteredConversations.length}</span>
          </div>

          <div className="toolbar-row">
            <div className="tabs">
              {[
                { label: 'Todas', value: 'all' },
                { label: 'Abiertas', value: 'open' },
                { label: 'Escaladas', value: 'escalated' },
                { label: 'Cerradas', value: 'closed' }
              ].map((item) => (
                <button
                  key={item.value}
                  className={`tab-button ${tab === item.value ? 'active' : ''}`}
                  onClick={() => setTab(item.value as typeof tab)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input
              placeholder="Filtrar por contacto o intención..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {filteredConversations.length === 0 ? (
            <EmptyState title="Sin resultados" description="No hay conversaciones para esos filtros." />
          ) : null}

          {filteredConversations.length > 0 ? <div className="conversation-layout">
            <aside className="conversation-list">
              {filteredConversations.map((conversation) => (
                <button
                  key={conversation.id}
                  className={`conversation-list-item ${
                    selectedConversation?.id === conversation.id ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedConversationId(conversation.id)}
                >
                  <h4>
                    {conversation.contact.firstName} {conversation.contact.lastName ?? ''}
                  </h4>
                  <p>{conversation.detectedIntent ?? 'Sin intención detectada'}</p>
                  <span className="badge">{conversation.status}</span>
                </button>
              ))}
            </aside>

            <section className="conversation-detail">
              {selectedConversation ? (
                <article className="conversation-card">
                  <header>
                    <h3>
                      {selectedConversation.contact.firstName} {selectedConversation.contact.lastName ?? ''}
                    </h3>
                    <span className="badge">{selectedConversation.status}</span>
                  </header>
                  <p>
                    Intención: <strong>{selectedConversation.detectedIntent ?? '-'}</strong> | Objeción:{' '}
                    <strong>{selectedConversation.detectedObjection ?? '-'}</strong> | Sentimiento:{' '}
                    <strong>{selectedConversation.sentiment ?? '-'}</strong>
                  </p>
                  <p>Siguiente acción sugerida: {selectedConversation.nextBestAction ?? '-'}</p>
                  <div className="message-timeline">
                    {selectedConversation.messages.map((message) => (
                      <div key={message.id} className={`message ${message.direction}`}>
                        <div className="message-meta">
                          <span className="badge">{message.channel}</span>
                          <small>{message.status}</small>
                        </div>
                        <p>{message.content}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ) : (
                <EmptyState title="Sin selección" description="Selecciona una conversación en la bandeja." />
              )}
            </section>
          </div> : null}
        </>
      ) : null}
    </Panel>
  );
}
