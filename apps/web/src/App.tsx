import { Navigate, Route, Routes } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { authStorage } from './auth';
import { AppLayout } from './layout/AppLayout';
import { useApiData } from './hooks/useApiData';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { ConversationsPage } from './pages/ConversationsPage';
import { MeetingsPage } from './pages/MeetingsPage';
import { HumanReviewPage } from './pages/HumanReviewPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { ObservabilityPage } from './pages/ObservabilityPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [token, setToken] = useState<string | null>(authStorage.getToken());
  const humanTasks = useApiData<Array<{ id: string; status: string }>>(
    '/human-review/tasks',
    token ?? undefined,
    'GET',
    undefined,
    Boolean(token)
  );
  const pendingAlerts = (humanTasks.data ?? []).filter((item) => item.status === 'pending').length;

  const actions = useMemo(
    () => ({
      login: (newToken: string) => {
        authStorage.setToken(newToken);
        setToken(newToken);
      },
      logout: () => {
        authStorage.clearToken();
        setToken(null);
      }
    }),
    []
  );

  if (!token) {
    return <LoginPage onLogin={actions.login} />;
  }

  return (
    <AppLayout onLogout={actions.logout} pendingAlerts={pendingAlerts}>
      <Routes>
        <Route path="/" element={<DashboardPage token={token} />} />
        <Route path="/leads" element={<LeadsPage token={token} />} />
        <Route path="/organizations" element={<OrganizationsPage token={token} />} />
        <Route path="/campaigns" element={<CampaignsPage token={token} />} />
        <Route path="/templates" element={<TemplatesPage token={token} />} />
        <Route path="/conversations" element={<ConversationsPage token={token} />} />
        <Route path="/meetings" element={<MeetingsPage token={token} />} />
        <Route path="/human-review" element={<HumanReviewPage token={token} />} />
        <Route path="/knowledge" element={<KnowledgePage token={token} />} />
        <Route path="/observability" element={<ObservabilityPage token={token} />} />
        <Route path="/settings" element={<SettingsPage token={token} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
