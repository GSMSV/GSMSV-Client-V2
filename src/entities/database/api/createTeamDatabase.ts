import { callApi } from '../../../shared/api';
import type { DatabaseEngine } from '../model/types';

interface CreateTeamDatabaseOptions {
  idempotencyKey: string;
  signal?: AbortSignal;
}

export function createTeamDatabase(teamId: string, name: string, engine: DatabaseEngine, { idempotencyKey, signal }: CreateTeamDatabaseOptions) {
  return callApi('createTeamDatabase', {
    path: { team_id: teamId },
    body: { name, engine },
    header: { 'Idempotency-Key': idempotencyKey },
    signal,
  });
}
