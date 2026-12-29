export type StudentNavigationKey =
  | 'home'
  | 'vm-create'
  | 'serverless'
  | 'database'
  | 'apps'
  | 'team'
  | 'docs'
  | 'support'
  | 'settings'
  | 'none';

export type StudentPaths = ReturnType<typeof studentPaths>;

export function studentPaths(teamId: string | undefined, demoMode: boolean) {
  const team = teamId ? `/teams/${encodeURIComponent(teamId)}` : '';
  return {
    home: team || '/',
    'vm-create': demoMode ? `${team}/vms/new` : undefined,
    serverless: '/serverless',
    database: teamId ? `/databases?owner=${encodeURIComponent(teamId)}` : '/databases',
    apps: `${team}/apps`,
    team: team || '/teams',
    docs: '/help',
    support: demoMode ? '/support/inquiries' : undefined,
    settings: `${team}/settings`,
  };
}
