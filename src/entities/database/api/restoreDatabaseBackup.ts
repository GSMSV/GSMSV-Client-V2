import { callApi } from '../../../shared/api';

export interface RestoreDatabaseBackupResponse {
  operation: { id: string; type: string; status: string };
  resource: { grn: string };
  pre_restore_backup: { id: string };
}

export function restoreDatabaseBackup(databaseGrn: string, backupId: string, confirmName: string, signal?: AbortSignal) {
  return callApi('restoreDatabaseBackup', {
    path: { database_grn: databaseGrn, backup_id: backupId },
    body: { confirm_name: confirmName },
    signal,
  });
}
