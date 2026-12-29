import { callApi, type ApiResult } from '../../../shared/api';

export type RenameDatabaseResponse = ApiResult<'renameDatabase'>;

export function renameDatabase(databaseGrn: string, name: string, signal?: AbortSignal) {
  return callApi('renameDatabase', { path: { database_grn: databaseGrn }, body: { name }, signal });
}
