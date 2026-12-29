import { callApi, collectPages } from '../../../shared/api';

interface ListPersonalAppsOptions {
  limit?: number;
  signal?: AbortSignal;
}

export async function listPersonalApps({ limit = 100, signal }: ListPersonalAppsOptions = {}) {
  return collectPages(query => callApi('listPersonalApps', { query, signal }), limit);
}
