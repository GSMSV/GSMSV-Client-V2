import type { operations } from './contracts.generated';
import { endpoints } from './endpoints.generated';
import { getApiUrl, requestBlob, requestJson, requestNoContent, requestText, type ApiRequestInit } from './requestJson';

type Endpoint = keyof typeof endpoints;
type UrlOperation = {
  [K in Endpoint]: typeof endpoints[K]['kind'] extends 'redirect' | 'stream' ? K : never
}[Endpoint];
type RequestOperation = Exclude<Endpoint, UrlOperation>;
type Success<K extends Endpoint> = operations[K]['responses'][keyof operations[K]['responses'] & (200 | 201 | 202 | 204)];

export type ApiResult<K extends RequestOperation> =
  Success<K> extends { content: { 'application/json': infer Value } } ? Value :
  typeof endpoints[K]['kind'] extends 'blob' ? Blob :
  typeof endpoints[K]['kind'] extends 'text' ? string : void;

type OperationBody<T> = T extends { content: { 'application/json': infer Body } } ? Body :
  T extends { content: { 'multipart/form-data': unknown } } ? FormData : never;

type Options<K extends RequestOperation> = operations[K]['parameters'] & {
  signal?: AbortSignal;
  timeoutMs?: number;
} & (operations[K] extends { requestBody: infer T }
  ? { body: OperationBody<T> }
  : { body?: OperationBody<operations[K]['requestBody']> });

interface Parameters {
  path?: Record<string, string | number>;
  query?: Record<string, string | number | boolean | undefined>;
}

function operationPath(id: Endpoint, { path, query }: Parameters) {
  const url = endpoints[id].path.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = path?.[key];
    if (value == null || value === '' || value === '.' || value === '..') {
      throw new TypeError(`Invalid path parameter: ${key}`);
    }
    return encodeURIComponent(value);
  });
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value));
  }
  return params.size ? `${url}?${params}` : url;
}

/** OAuth 리다이렉트와 EventSource는 일반 fetch와 수명 및 응답 형식이 다르다. */
export function getOperationUrl<K extends UrlOperation>(id: K, params: operations[K]['parameters']) {
  return getApiUrl(operationPath(id, params));
}

export function callApi<K extends RequestOperation>(id: K, options: Options<K>): Promise<ApiResult<K>>;
export function callApi(id: RequestOperation, options: { [K in RequestOperation]: Options<K> }[RequestOperation]): Promise<unknown> {
  const { method, kind } = endpoints[id];
  const path = operationPath(id, options);
  const { signal, timeoutMs, header, body } = options;
  const headers = new Headers();
  for (const [key, value] of Object.entries(header ?? {})) {
    if (value !== undefined) headers.set(key, String(value));
  }
  const init: ApiRequestInit = {
    method, signal, timeoutMs, headers, cache: 'no-store',
    body: body instanceof FormData ? body : JSON.stringify(body),
  };
  switch (kind) {
    case 'empty': return requestNoContent(path, init);
    case 'blob': return requestBlob(path, init);
    case 'text': return requestText(path, init);
    case 'json': return requestJson(path, init);
  }
}
