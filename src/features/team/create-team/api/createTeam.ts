import { callApi, type ApiResult } from '../../../../shared/api';

export type CreateTeamResponse = ApiResult<'createTeam'>;

export function createTeam(name: string, signal?: AbortSignal) {
  return callApi('createTeam', { body: { name: name.trim() }, signal });
}
