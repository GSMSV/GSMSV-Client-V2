import { callApi } from '../../../shared/api';

export async function listInfraNodes(signal?: AbortSignal) {
  const response = await callApi('listInfraNodes', { signal });
  return response.items;
}
