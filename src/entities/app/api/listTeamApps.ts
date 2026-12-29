import { callApi, collectPages } from '../../../shared/api';

interface ListTeamAppsOptions {
  teamId: string;
  limit?: number;
  signal?: AbortSignal;
}

export async function listTeamApps({ teamId, limit = 100, signal }: ListTeamAppsOptions) {
  if (!teamId.trim()) throw new TypeError('Team id is required');
  return collectPages(query => callApi('listTeamApps', { path: { team_id: teamId }, query, signal }), limit);
}
