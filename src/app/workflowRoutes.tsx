import { Suspense } from 'react';
import type { RouteObject } from 'react-router';

import { DatabaseQueryDemoPage } from '../pages/database';
import { DedicatedDatabaseRequestPage } from '../pages/database';
import { AdminDatabaseApprovalsDemoPage } from '../pages/admin';
import { AdminTeamApprovalsDemoPage } from '../pages/admin';
import { InquiryDemoPage } from '../pages/support';
import { AdminInquiriesDemoPage } from '../pages/admin';
import { DemoAdminAccountsPage } from '../pages/admin';
import { DemoAdminVmDetailPage } from '../pages/admin';
import { CliLoginApprovalDemoPage } from '../pages/auth';
import { CliLoginEntryDemoPage } from '../pages/auth';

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
