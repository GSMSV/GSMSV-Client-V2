import { ApiRequestError, callApi, type ApiResult } from '../../../shared/api';

export type TeamUsage = ApiResult<'getTeamUsage'>;

function validAmount(amount: TeamUsage['db']['count'] | undefined, fractional = false) {
  if (!amount) return false;
  return [amount.used, amount.limit].every(value =>
    value >= 0 && (fractional ? Number.isFinite(value) : Number.isSafeInteger(value)));
}

export async function getTeamUsage(teamId: string, signal?: AbortSignal): Promise<TeamUsage> {
  const value = await callApi('getTeamUsage', { path: { team_id: teamId }, signal });
  const amounts = [
    value?.vm?.vcpu, value?.vm?.ram_gb, value?.vm?.ssd_gb,
    value?.db?.count, value?.db?.dedicated,
    value?.app?.count, value?.app?.memory_mb, value?.app?.always_on,
  ];
  if (value?.team_id !== teamId || !amounts.every(item => validAmount(item))
    || !validAmount(value.db?.storage_gb, true) || typeof value.db.write_locked !== 'boolean'
    || (value.updated_at !== null && (typeof value.updated_at !== 'string' || !Number.isFinite(Date.parse(value.updated_at))))) {
    throw new ApiRequestError(200, 'INVALID_RESPONSE');
  }
  return value;
}
