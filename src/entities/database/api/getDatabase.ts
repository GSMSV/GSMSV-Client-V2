import { callApi } from '../../../shared/api';

export function getDatabase(databaseGrn: string, signal?: AbortSignal) {
  return callApi('getDatabase', { path: { database_grn: databaseGrn }, signal });
}
