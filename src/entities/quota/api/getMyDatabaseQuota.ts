import { callApi } from '../../../shared/api';
import type { DatabaseQuota } from '../model/types';

export function getMyDatabaseQuota(signal?: AbortSignal): Promise<DatabaseQuota> {
  return callApi('getMyQuota', { signal });
}
