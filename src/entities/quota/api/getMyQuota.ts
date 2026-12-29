import { callApi } from '../../../shared/api';
import type { MyQuota } from '../model/types';

export function getMyQuota(signal?: AbortSignal): Promise<MyQuota> {
  return callApi('getMyQuota', { signal });
}
