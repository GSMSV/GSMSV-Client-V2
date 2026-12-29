import { callApi, type ApiResult } from '../../../../shared/api';

export type AppSubdomainAvailability = ApiResult<'checkAppSubdomain'>;

export function checkAppSubdomain(name: string, signal?: AbortSignal) {
  return callApi('checkAppSubdomain', { query: { name }, signal });
}
