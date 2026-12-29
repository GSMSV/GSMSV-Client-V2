import { callApi, type ApiResult } from '../../../../shared/api';

export type CreatedPersonalApp = ApiResult<'createPersonalApp'>;

export function createPersonalApp(name: string, signal?: AbortSignal) {
  return callApi('createPersonalApp', { body: { name }, signal });
}
