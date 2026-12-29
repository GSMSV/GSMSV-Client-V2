import { Suspense, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, Outlet, useParams, type RouteObject } from 'react-router';
import { clearSessionUser } from '../entities/session';
import { onSessionExpired } from '../shared/api';
import { loadWorkspaceSession, loginPath, SessionError } from './session/workspaceSession';
import { applyDemoMode, isDemoMode } from '../shared/demo';
import { useRouteFocus } from '../shared/lib';
import { GlobalStateDialogs } from '../widgets/student-shell';
import { ensureWorkspaceSession } from './session/ensureWorkspaceSession';
import { AdminInfrastructurePage } from '../pages/admin';
import {
  loadAppRoutes,
  AppsListPage,
  TeamAppsListPage,
  AppCreateSourcePage,
  AppCreateServicePage,
  AppSettingsPage,
  AppOverviewPage,
} from '../pages/apps';
import { loadRoleSelection, loginCallbackLoader, LoginPage } from '../pages/auth';
import {
  DatabaseListPage,
  DatabaseCreatePage,
  DatabaseDetailPage,
  DatabaseBackupsPage,
  DatabaseSettingsPage,
} from '../pages/database';
import { DesignSystemPage } from '../pages/design-system';
import { PublicDocsPage, AuthenticatedDocsPage } from '../pages/docs';
import { PersonalResourcesPage } from '../pages/home';
import NotFoundPage, { RouteErrorBoundary } from '../pages/not-found';
import { loadServerlessRoutes, ServerlessListPage } from '../pages/serverless';
import { AccountSettingsPage, NotificationSettingsPage } from '../pages/settings';
import { PublicStatusPage } from '../pages/status';
import { TeamsHomePage, TeamCreatePage, TeamSettingsPage, TeamInvitationAcceptPage } from '../pages/teams';
import { loadVmRoutes, VMNetworkPage } from '../pages/vm';

/** 화면 코드를 받는 동안은 비워 둔다(각 화면이 자체 로딩 상태를 그린다). */
function page(Page: ComponentType) {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}

function TeamHomeRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamsHomePage teamId={teamId} />;
}

function HomeRoute() {
  return (
    <Suspense fallback={null}>
      <PersonalResourcesPage />
    </Suspense>
  );
}

function TeamAppsRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamAppsListPage key={teamId} teamId={teamId ?? ''} />;
}

function TeamAppCreateSourceRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <AppCreateSourcePage key={teamId} teamId={teamId} />;
}

function TeamAppCreateServiceRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <AppCreateServicePage key={teamId} teamId={teamId} />;
}

function VMNetworkRoute() {
  const { vmGrn } = useParams<{ vmGrn: string }>();
  return <VMNetworkPage key={vmGrn} />;
}

let demoRoutes: RouteObject[] = [];
let demoSessionGate: RouteObject['Component'];

if (isDemoMode()) {
  const [roleSelection, vms, databaseSupport, apps, serverless, sessionGate] = await Promise.all([
    loadRoleSelection(),
    loadVmRoutes(),
    import('./workflowRoutes'),
    loadAppRoutes(),
    loadServerlessRoutes(),
    import('../pages/demo-session'),
  ]);
  const RoleSelectionDemoPage = roleSelection.default;
  demoSessionGate = sessionGate.default;

  demoRoutes = [
    {
      path: '/__demo/role-selection',
      element: page(RoleSelectionDemoPage),
    },
    ...vms.demoVmRoutes,
    ...databaseSupport.demoDatabaseSupportRoutes,
    ...apps.demoAppRoutes,
    ...serverless.serverlessDemoRoutes,
  ];
}

const routes: RouteObject[] = [
  ...demoRoutes,
  {
    path: '/admin',
    element: <Navigate to="/admin/infra" replace />,
  },
  {
    path: '/',
    element: <HomeRoute />,
  },
  {
    path: '/login/callback',
    loader: loginCallbackLoader,
  },
  {
    path: '/login',
    element: page(LoginPage),
  },
  {
    path: '/apps/new/service',
    element: page(AppCreateServicePage),
  },
  {
    path: '/serverless',
    element: page(ServerlessListPage),
  },
  {
    path: '/teams/invitations/accept',
    element: page(TeamInvitationAcceptPage),
  },
  {
    path: '/teams/new',
    element: page(TeamCreatePage),
  },
  {
    path: '/teams/:teamId/apps',
    element: page(TeamAppsRoute),
  },
  {
    path: '/teams/:teamId/apps/new/service',
    element: page(TeamAppCreateServiceRoute),
  },
  {
    path: '/teams/:teamId/apps/new',
    element: page(TeamAppCreateSourceRoute),
  },
  {
    path: '/teams/:teamId/settings',
    element: page(TeamSettingsRoute),
  },
  {
    path: '/teams/:teamId',
    element: page(TeamHomeRoute),
  },
  {
    path: '/teams',
    element: page(TeamHomeRoute),
  },
  {
    path: '/apps/new',
    element: page(AppCreateSourcePage),
  },
  {
    path: '/apps/:appGrn/settings',
    element: page(AppSettingsRoute),
  },
  {
    path: '/apps/:appGrn',
    element: page(AppOverviewRoute),
  },
  {
    path: '/apps',
    element: page(AppsListPage),
  },
  {
    path: '/vms/:vmGrn/network',
    element: page(VMNetworkRoute),
  },
  {
    path: '/settings',
    element: page(AccountSettingsPage),
  },
  {
    path: '/settings/notifications',
    element: page(NotificationSettingsPage),
  },
  {
    path: '/docs',
    element: page(PublicDocsPage),
  },
  {
    path: '/help',
    element: page(AuthenticatedDocsPage),
  },
  {
    path: '/status',
    element: page(PublicStatusPage),
  },
  {
    path: '/admin/infra',
    element: page(AdminInfrastructurePage),
  },
  {
    path: '/admin/vms',
    element: page(AdminInfrastructurePage),
  },
  {
    path: '/databases/new',
    element: page(DatabaseCreatePage),
  },
  {
    path: '/databases/:databaseGrn/settings',
    element: page(DatabaseSettingsRoute),
  },
  {
    path: '/databases/:databaseGrn/backups',
    element: page(DatabaseBackupsRoute),
  },
  {
    path: '/databases/:databaseGrn',
    element: page(DatabaseDetailRoute),
  },
  {
    path: '/databases',
    element: page(DatabaseListPage),
  },
  {
    path: '/__design-system',
    element: page(DesignSystemPage),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

function AppRoot() {
  useRouteFocus();
  return (
    <>
      <Outlet />
      <GlobalStateDialogs />
    </>
  );
}

// 초대 수락 화면은 로그인 전에도 토큰을 처리한다. OAuth 콜백과 병렬로 세션을 확인하지 않는다.
const publicPaths = new Set(['/login', '/login/callback', '/teams/invitations/accept', '/docs', '/status', '*']);
const apiRoutes: RouteObject[] = [
  ...routes.filter(route => publicPaths.has(route.path ?? '')),
  {
    id: 'workspace',
    loader: loadWorkspaceSession,
    errorElement: <SessionError />,
    children: [
      ...routes.filter(route => !publicPaths.has(route.path ?? '') && route.path !== '/__design-system'),
      { path: '/teams/:teamId/vms/:vmGrn/network', element: page(VMNetworkRoute) },
    ],
  },
];

export const router = createBrowserRouter([{
  Component: AppRoot,
  loader: ({ request }) => {
    const url = new URL(request.url);
    applyDemoMode(url.search);
    ensureWorkspaceSession(url.pathname);
    return null;
  },
  errorElement: <RouteErrorBoundary />,
  children: demoSessionGate ? [{ Component: demoSessionGate, children: routes }] : apiRoutes,
}]);

if (!isDemoMode()) {
  const unsubscribe = onSessionExpired(() => {
    const { matches, location, navigation } = router.state;
    if (navigation.state !== 'idle' || !matches.some(match => match.route.id === 'workspace')) return;
    clearSessionUser();
    void router.navigate(loginPath(location), { replace: true });
  });
  import.meta.hot?.dispose(unsubscribe);
}

function AppSettingsRoute() {
  const { appGrn } = useParams<{ appGrn: string }>();
  return <AppSettingsPage key={appGrn} />;
}

function AppOverviewRoute() {
  const { appGrn } = useParams<{ appGrn: string }>();
  return <AppOverviewPage key={appGrn} />;
}

function TeamSettingsRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamSettingsPage key={teamId} teamId={teamId ?? ''} />;
}

function DatabaseDetailRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseDetailPage key={databaseGrn} />;
}

function DatabaseBackupsRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseBackupsPage key={databaseGrn} />;
}

function DatabaseSettingsRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseSettingsPage key={databaseGrn} />;
}
