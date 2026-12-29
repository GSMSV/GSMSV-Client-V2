import { callApi, type ApiResult } from '../../../shared/api';

export type AppOperationResponse = ApiResult<'deleteApp'>;

export function getApp(appGrn: string, signal?: AbortSignal) {
  return callApi('getApp', { path: { app_grn: appGrn }, signal });
}

export function updateApp(appGrn: string, name: string, signal?: AbortSignal) {
  return callApi('updateApp', { path: { app_grn: appGrn }, body: { name }, signal });
}

export function deleteApp(appGrn: string, name: string, signal?: AbortSignal) {
  return callApi('deleteApp', { path: { app_grn: appGrn }, header: { 'X-Confirm-Name': encodeURIComponent(name) }, signal });
}

export function extendApp(appGrn: string, signal?: AbortSignal) {
  return callApi('extendApp', { path: { app_grn: appGrn }, signal });
}
