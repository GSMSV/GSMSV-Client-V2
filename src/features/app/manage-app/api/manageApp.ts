import { requestJson } from '../../../../shared/api';
import type { AppDetail } from '../../../../entities/app';

export interface AppOperationResponse {
  operation: { id: string; status: string; stage: string | null };
  resource: AppDetail;
}

function appPath(appGrn: string) {
  return `/api/v2/apps/${encodeURIComponent(appGrn)}`;
}

export function getApp(appGrn: string, signal?: AbortSignal) {
  return requestJson<AppDetail>(appPath(appGrn), { signal });
}

export function updateApp(appGrn: string, name: string, signal?: AbortSignal) {
  return requestJson<AppDetail>(appPath(appGrn), {
    method: 'PATCH',
    body: JSON.stringify({ name }),
    signal,
  });
}

export function deleteApp(appGrn: string, name: string, signal?: AbortSignal) {
  return requestJson<AppOperationResponse>(appPath(appGrn), {
    method: 'DELETE',
    headers: { 'X-Confirm-Name': encodeURIComponent(name) },
    signal,
  });
}

export function extendApp(appGrn: string, signal?: AbortSignal) {
  return requestJson<AppDetail>(`${appPath(appGrn)}/extend`, {
    method: 'POST',
    signal,
  });
}
