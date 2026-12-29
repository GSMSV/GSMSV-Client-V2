import { callApi, collectPages } from '../../../shared/api';

export async function listMyTeams(signal?: AbortSignal) {
  return collectPages(query => callApi('listMyTeams', { query, signal }));
}
