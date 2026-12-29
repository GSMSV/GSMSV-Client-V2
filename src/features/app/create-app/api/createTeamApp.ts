import { callApi, type ApiResult } from '../../../../shared/api';

export type CreatedTeamApp = ApiResult<'createTeamApp'>;

export function createTeamApp(teamId: string, name: string, signal?: AbortSignal) {
  if (!teamId.trim()) throw new TypeError('Team id is required');
  return callApi('createTeamApp', { path: { team_id: teamId }, body: { name }, signal });
}
