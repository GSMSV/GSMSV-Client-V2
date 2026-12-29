import { callApi } from '../../../shared/api';

export function rotateDatabasePassword(databaseGrn: string, signal?: AbortSignal) {
  return callApi('rotateDatabasePassword', { path: { database_grn: databaseGrn }, signal });
}
