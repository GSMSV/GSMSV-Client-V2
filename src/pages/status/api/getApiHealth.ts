import { ApiRequestError, callApi } from '../../../shared/api';

export interface ApiHealth {
  status: 'UP' | 'DOWN';
}

export async function getApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  try {
    return await callApi('getHealth', { signal });
  } catch (error) {
    // The public contract returns HTTP 503 with { status: DOWN } for an unhealthy API.
    if (error instanceof ApiRequestError && error.status === 503) return { status: 'DOWN' };
    throw error;
  }
}
