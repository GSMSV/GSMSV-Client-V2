import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router';

const DatabaseQueryDemoPage = lazy(() => import('../pages/database/DatabaseQueryDemoPage'));
const DedicatedDatabaseRequestPage = lazy(() => import('../pages/database/DedicatedDatabaseRequestPage'));
const AdminDatabaseApprovalsDemoPage = lazy(() => import('../pages/admin/AdminDatabaseApprovalsDemoPage'));
const AdminTeamApprovalsDemoPage = lazy(() => import('../pages/admin/AdminTeamApprovalsDemoPage'));
const InquiryDemoPage = lazy(() => import('../pages/support/InquiryDemoPage'));
const AdminInquiriesDemoPage = lazy(() => import('../pages/admin/AdminInquiriesDemoPage'));
const DemoAdminAccountsPage = lazy(() => import('../pages/admin/DemoAdminAccountsPage'));
const DemoAdminVmDetailPage = lazy(() => import('../pages/admin/DemoAdminVmDetailPage'));
const CliLoginApprovalDemoPage = lazy(() => import('../pages/auth/CliLoginApprovalDemoPage'));
const CliLoginEntryDemoPage = lazy(() => import('../pages/auth/CliLoginEntryDemoPage'));

function screen(Element: typeof DatabaseQueryDemoPage) {
  return <Suspense fallback={null}><Element /></Suspense>;
}

/** Frontend-only workflows guarded by demo mode and, for admin pages, the demo role. */
export const demoDatabaseSupportRoutes: RouteObject[] = [
  { path: '/cli', element: screen(CliLoginEntryDemoPage) },
  { path: '/databases/:databaseId/query', element: screen(DatabaseQueryDemoPage) },
  { path: '/databases/dedicated/new', element: screen(DedicatedDatabaseRequestPage) },
  { path: '/teams/:teamId/databases/dedicated/new', element: screen(DedicatedDatabaseRequestPage) },
  { path: '/admin/database-approvals', element: screen(AdminDatabaseApprovalsDemoPage) },
  { path: '/admin/team-approvals', element: screen(AdminTeamApprovalsDemoPage) },
  { path: '/support/inquiries', element: screen(InquiryDemoPage) },
  { path: '/admin/inquiries', element: screen(AdminInquiriesDemoPage) },
  { path: '/admin/accounts', element: screen(DemoAdminAccountsPage) },
  { path: '/admin/vms/:vmId', element: screen(DemoAdminVmDetailPage) },
  { path: '/cli/approve', element: screen(CliLoginApprovalDemoPage) },
];
