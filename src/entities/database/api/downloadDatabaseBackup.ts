import { callApi } from '../../../shared/api';

export function downloadDatabaseBackup(databaseGrn: string, backupId: string, signal?: AbortSignal) {
  return callApi('downloadDatabaseBackup', { path: { database_grn: databaseGrn, backup_id: backupId }, signal });
}
