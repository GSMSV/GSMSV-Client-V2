import { callApi, collectPages } from '../../../shared/api';

interface ListDatabaseOptions {
  owner?: string;
  limit?: number;
  signal?: AbortSignal;
}

export async function listDatabases({ owner = 'me', limit = 100, signal }: ListDatabaseOptions = {}) {
  return collectPages(query => callApi('listDatabases', { query: { owner, ...query }, signal }), limit);
}
