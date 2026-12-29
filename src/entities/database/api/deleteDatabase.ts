import { callApi } from '../../../shared/api';

interface DeleteDatabaseOptions {
  idempotencyKey: string;
  signal?: AbortSignal;
}

export function deleteDatabase(databaseGrn: string, confirmationName: string, { idempotencyKey, signal }: DeleteDatabaseOptions) {
  return callApi('deleteDatabase', {
    path: { database_grn: databaseGrn },
    header: { 'Idempotency-Key': idempotencyKey, 'X-Confirm-Name': encodeURIComponent(confirmationName) },
    signal,
  });
}
