import { callApi } from '../../../shared/api';
import type { DatabaseEngine } from '../model/types';

interface CreatePersonalDatabaseOptions {
  idempotencyKey: string;
  signal?: AbortSignal;
}

export function createPersonalDatabase(name: string, engine: DatabaseEngine, { idempotencyKey, signal }: CreatePersonalDatabaseOptions) {
  return callApi('createPersonalDatabase', {
    body: { name, engine },
    header: { 'Idempotency-Key': idempotencyKey },
    signal,
  });
}
