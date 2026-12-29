import { callApi } from '../../../shared/api';

export async function listNodeVms(node: string, signal?: AbortSignal) {
  const response = await callApi('listNodeVms', { path: { node }, signal });
  return response.items;
}
