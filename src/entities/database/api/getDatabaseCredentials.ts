import { callApi } from '../../../shared/api';

export function getDatabaseCredentials(databaseGrn: string, signal?: AbortSignal) {
  return callApi('getDatabaseCredentials', { path: { database_grn: databaseGrn }, signal });
}
