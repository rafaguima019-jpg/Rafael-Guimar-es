import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createRootRoute, createRoute, createRouter, Outlet, RouterProvider, useRouterState } from '@tanstack/react-router';
import type { Session } from '@supabase/supabase-js';
import { Toaster } from 'sonner';
import './styles.css';
import { supabase } from './lib/supabase';
import { DataProvider } from './lib/nutrifollow/store';
import { TODAY } from './lib/nutrifollow/data';
import { Layout } from './components/nutrifollow/layout';
import { Auth } from './components/nutrifollow/auth';
import { Dashboard } from './components/nutrifollow/dashboard';
import { Patients, PatientDetail } from './components/nutrifollow/patients';
import { Checkins } from './components/nutrifollow/checkins';
import { Alerts } from './components/nutrifollow/alerts';
import { Agenda } from './components/nutrifollow/agenda';
import { Reports } from './components/nutrifollow/reports';
import { Settings } from './components/nutrifollow/settings';
import { PatientArea } from './components/nutrifollow/patient-area';

function Private() {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined) return <div className="loading">Carregando…</div>;
  if (!session) return <Auth />;
  return <DataProvider key={session.user.id} uid={session.user.id}><Layout><Outlet /></Layout></DataProvider>;
}
function Root() {
  const path = useRouterState({ select: s => s.location.pathname });
  return <>{path.startsWith('/acompanhamento/') ? <Outlet /> : <Private />}<Toaster richColors position="top-right" /></>;
}
const root = createRootRoute({ component: Root, notFoundComponent: () => <div className="loading">Página não encontrada. <a href="/">Voltar</a></div> });
const r = <P extends string>(path: P, component: () => React.ReactNode) => createRoute({ getParentRoute: () => root, path, component });
const str = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined);
const search = (...keys: string[]) => (s: Record<string, unknown>): Record<string, string | undefined> => Object.fromEntries(keys.map(k => [k, str(s, k)]));
const patients = createRoute({ getParentRoute: () => root, path: '/pacientes', validateSearch: search('q', 'status'), component: function P() { const { q, status } = patients.useSearch(); const nav = patients.useNavigate(); return <Patients q={q || ''} status={status || 'Todos'} onSearch={v => nav({ to: '.', search: { q: v || undefined, status }, replace: true })} onStatus={v => nav({ to: '.', search: { q, status: v }, replace: true })} />; } });
const patient = createRoute({ getParentRoute: () => root, path: '/pacientes/$id', component: function P() { const { id } = patient.useParams(); return <PatientDetail key={id} id={id} />; } });
const checkins = createRoute({ getParentRoute: () => root, path: '/check-ins', validateSearch: search('tab'), component: function P() { const { tab } = checkins.useSearch(); const nav = checkins.useNavigate(); return <Checkins tab={tab || 'Todos'} onTab={v => nav({ to: '.', search: { tab: v } })} />; } });
const alerts = createRoute({ getParentRoute: () => root, path: '/alertas', validateSearch: search('tipo'), component: function P() { const { tipo } = alerts.useSearch(); const nav = alerts.useNavigate(); return <Alerts type={tipo || 'Todos'} onType={v => nav({ to: '.', search: { tipo: v } })} />; } });
const agenda = createRoute({ getParentRoute: () => root, path: '/agenda', validateSearch: search('date', 'tab'), component: function P() { const { date, tab } = agenda.useSearch(); const nav = agenda.useNavigate(); return <Agenda date={date || TODAY} tab={tab || 'Calendário'} onDate={v => nav({ to: '.', search: s => ({ ...s, date: v }) })} onTab={v => nav({ to: '.', search: s => ({ ...s, tab: v }) })} />; } });
const area = createRoute({ getParentRoute: () => root, path: '/acompanhamento/$token', component: function P() { const { token } = area.useParams(); return <PatientArea token={token} />; } });
const router = createRouter({ routeTree: root.addChildren([r('/', Dashboard), patients, patient, checkins, alerts, agenda, r('/relatorios', Reports), r('/configuracoes', Settings), area]) });
declare module '@tanstack/react-router' { interface Register { router: typeof router } }
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
