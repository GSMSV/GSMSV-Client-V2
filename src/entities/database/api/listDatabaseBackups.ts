import { callApi } from '../../../shared/api';

export async function listDatabaseBackups(databaseGrn: string, signal?: AbortSignal) {
  const response = await callApi('listDatabaseBackups', { path: { database_grn: databaseGrn }, signal });
  return response.items;
}
