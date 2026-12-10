import {
  CorsProxyService,
  createTrexClient,
  TrexHttpError,
  type CorsProxyConfig,
  type ICorsProxyService,
} from '../../core/http';
import { createDemoEndpointService, type IDemoEndpointService } from '../../core/endpoints';
import type { QueryParams, TrexRequestConfig } from '../../core/http/interfaces';
import type {
  ExecutionResult,
  IRequestRunnerService,
  RequestTab,
} from './interfaces';

import type { PreparedRequest } from './request-preparation.service';

class RequestRunnerService implements IRequestRunnerService {
  public readonly fetchFn: typeof fetch;
  private readonly demoEndpoints: IDemoEndpointService;
  private readonly corsProxyService: ICorsProxyService;
  private readonly customFetch?: typeof fetch;

  constructor(
    customFetch?: typeof fetch,
    demoEndpoints?: IDemoEndpointService,
    corsProxyService?: ICorsProxyService,
  ) {
    this.customFetch = customFetch;
    this.demoEndpoints = demoEndpoints ?? createDemoEndpointService();
    this.corsProxyService = corsProxyService ?? new CorsProxyService();
    this.fetchFn = this.createFetch();
  }

  private createFetch = (corsProxy?: CorsProxyConfig): typeof fetch => {
    return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const urlString = typeof input === 'string' ? input : 'url' in input ? input.url : input.href;
      if (this.demoEndpoints.matches(urlString)) {
        return this.demoEndpoints.dispatch(urlString, init);
      }
      const activeFetch = this.customFetch ?? globalThis.fetch;
      const resolvedUrl = this.corsProxyService.resolveTargetUrl(urlString, corsProxy);
      return activeFetch(resolvedUrl !== urlString ? resolvedUrl : input, init);
    };
  };

  public async execute(
    tab: RequestTab,
    timeoutMs?: number,
    prepared?: PreparedRequest,
    corsProxy?: CorsProxyConfig,
  ): Promise<ExecutionResult> {
    const startTime = performance.now();
    const requestFetch = corsProxy ? this.createFetch(corsProxy) : this.fetchFn;
    const client = createTrexClient({
      fetch: requestFetch,
      timeout: timeoutMs,
    });

    let responseStatus = 200;
    let responseStatusText = 'OK';
    const responseHeaders: Record<string, string> = {};

    client.interceptors.response.use((res) => {
      responseStatus = res.status;
      responseStatusText = res.statusText;
      res.headers.forEach((val, key) => {
        responseHeaders[key.toLowerCase()] = val;
      });
      return res;
    });

    const params: QueryParams = prepared ? { ...prepared.params } : {};
    if (!prepared) {
      for (const p of tab.params) {
        if (p.enabled && p.key.trim().length > 0) {
          params[p.key] = p.value;
        }
      }
    }

    const headers: Record<string, string> = prepared ? { ...prepared.headers } : {};
    if (!prepared) {
      for (const h of tab.headers) {
        if (h.enabled && h.key.trim().length > 0) {
          headers[h.key] = h.value;
        }
      }
    }

    const rawBody = prepared ? prepared.body : tab.body;
    let requestData: unknown;
    if (tab.bodyType === 'json' && rawBody.trim().length > 0) {
      try {
        requestData = JSON.parse(rawBody);
      } catch {
        requestData = rawBody;
      }
      headers['Content-Type'] ??= 'application/json';
    } else if (tab.bodyType === 'text' && rawBody.trim().length > 0) {
      requestData = rawBody;
      headers['Content-Type'] ??= 'text/plain';
    }

    const config: TrexRequestConfig = {
      headers,
      params,
      data: requestData,
    };

    const targetUrl = prepared ? prepared.url : tab.url;

    try {
      const response = await client.request(tab.method, targetUrl, config);
      const durationMs = Math.round(performance.now() - startTime);

      const responseString =
        typeof response === 'string'
          ? response
          : JSON.stringify(response ?? '');
      const sizeBytes = new TextEncoder().encode(responseString).length;

      return {
        status: responseStatus,
        statusText: responseStatusText,
        durationMs,
        sizeBytes,
        headers: responseHeaders,
        data: response,
      };
    } catch (err: unknown) {
      const durationMs = Math.round(performance.now() - startTime);

      if (err instanceof TrexHttpError) {
        const errorHeaders: Record<string, string> = {};
        err.headers.forEach((val, key) => {
          errorHeaders[key.toLowerCase()] = val;
        });

        const errorString =
          typeof err.data === 'string'
            ? err.data
            : JSON.stringify(err.data ?? '');
        const sizeBytes = new TextEncoder().encode(errorString).length;

        return {
          status: err.status,
          statusText: err.statusText,
          durationMs,
          sizeBytes,
          headers: errorHeaders,
          data: err.data,
        };
      }

      const isCorsError = this.corsProxyService.isLikelyCorsError(err, targetUrl);
      const errorMessage = isCorsError
        ? 'Requisição bloqueada pela política de CORS do navegador (o servidor de destino não retornou Access-Control-Allow-Origin).'
        : (err as Error).message;

      return {
        status: 0,
        statusText: isCorsError ? 'CORS Error' : 'Error',
        durationMs,
        sizeBytes: 0,
        headers: {},
        data: null,
        error: errorMessage,
        ...(isCorsError ? { isCorsError: true } : {}),
      };
    }
  }
}

export { RequestRunnerService };
