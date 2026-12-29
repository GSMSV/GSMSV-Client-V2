import { callApi } from '../../../shared/api';

export function extendDatabase(databaseGrn: string, signal?: AbortSignal) {
  return callApi('extendDatabase', { path: { database_grn: databaseGrn }, signal });
}
