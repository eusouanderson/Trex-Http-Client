import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CurlFileParserService, HttpbinMockService } from '../../../../e2e/helpers';
import type { ParsedCurlRequest } from '../../../../e2e/interfaces';
import { createDefaultAuthRegistry } from '../../../core/security';
import { VariableResolverService } from '../../../core/variables';
import { CollectionRunnerService } from '../../collections/collection-runner.service';
import type { Collection } from '../../collections/interfaces';
import type { RequestTab } from '../interfaces';
import { RequestPreparationService } from '../request-preparation.service';
import { RequestRunnerService } from '../request-runner.service';
import { RequestValidatorService } from '../request-validator.service';

const CURL_FILE_PATH = resolve(process.cwd(), 'scripts', 'arquivos_testes.http');

const extractHeadersRecord = (rawHeaders?: HeadersInit): Record<string, string> => {
  const result: Record<string, string> = {};
  if (!rawHeaders) {
    return result;
  }
  if (rawHeaders instanceof Headers) {
    rawHeaders.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  if (Array.isArray(rawHeaders)) {
    for (const [key, value] of rawHeaders) {
      result[key] = value;
    }
    return result;
  }
  for (const [key, value] of Object.entries(rawHeaders)) {
    result[key] = value;
  }
  return result;
};

const buildMockFetch = (mockService: HttpbinMockService): typeof fetch => {
  return (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : 'url' in input ? input.url : input.href;
    const headers = extractHeadersRecord(init?.headers);
    const body = typeof init?.body === 'string' ? init.body : undefined;
    const mock = mockService.buildResponse(init?.method ?? 'GET', url, headers, body);

    const responseHeaders = new Headers();
    for (const [key, value] of Object.entries(mock.headers)) {
      responseHeaders.set(key, value);
    }
    if (mock.contentType !== undefined) {
      responseHeaders.set('content-type', mock.contentType);
    }

    const responseBody: BodyInit | null =
      mock.body instanceof Uint8Array
        ? Buffer.from(mock.body)
        : mock.body === '' && mock.contentType === undefined
          ? null
          : mock.body;

    return Promise.resolve(
      new Response(responseBody, {
        status: mock.status,
        statusText: mock.statusText,
        headers: responseHeaders,
      }),
    );
  };
};

const toRequestTab = (parsed: ParsedCurlRequest): RequestTab => {
  return {
    id: `curl-req-${parsed.index.toString()}`,
    name: parsed.name,
    method: parsed.method,
    url: parsed.url,
    params: [],
    headers: parsed.headers.map((header, idx) => ({
      id: `h-${parsed.index.toString()}-${idx.toString()}`,
      key: header.key,
      value: header.value,
      enabled: header.enabled ?? true,
    })),
    bodyType: parsed.body !== undefined ? 'text' : 'none',
    body: parsed.body ?? '',
    auth: { type: 'none' },
    isDirty: false,
  };
};

describe('Validação da Coleção de cURLs httpbin (scripts/arquivos_testes.http)', () => {
  const parser = new CurlFileParserService();
  const mockService = new HttpbinMockService();
  const mockFetch = buildMockFetch(mockService);
  const variableResolver = new VariableResolverService();
  const validator = new RequestValidatorService(variableResolver);
  const preparation = new RequestPreparationService(
    createDefaultAuthRegistry(),
    variableResolver,
  );
  const runner = new RequestRunnerService(mockFetch);

  const parsedRequests = parser.parseFile(CURL_FILE_PATH);

  it('deve fazer o parse de todos os 22 curls de scripts/arquivos_testes.http', () => {
    expect(parsedRequests).toHaveLength(22);

    for (const req of parsedRequests) {
      expect(req.url.startsWith('https://httpbin.org/')).toBe(true);
      expect(req.headers.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('deve validar e executar todas as 10 requisicoes /anything com seus respectivos metodos e headers', async () => {
    const anythingRequests = parsedRequests.filter((req) =>
      new URL(req.url).pathname.startsWith('/anything'),
    );
    expect(anythingRequests).toHaveLength(10);

    for (const req of anythingRequests) {
      const tab = toRequestTab(req);
      const validation = validator.validate(tab);
      expect(validation.isValid).toBe(true);

      const prepared = await preparation.prepare(tab);
      const result = await runner.execute(tab, 15000, prepared);

      expect(result.status).toBe(200);
      expect(result.error).toBeUndefined();
      const data = result.data as {
        method: string;
        url: string;
        headers: Record<string, string>;
      };
      expect(data.method).toBe(req.method);
      expect(data.url).toBe(req.url);
      expect(data.headers.accept).toBe('application/json');
    }
  });

  it('deve validar respostas de autenticacao (basic, bearer, digest e hidden-basic) tanto sem credenciais quanto com AuthConfig do Trex', async () => {
    const authRequests = parsedRequests.filter((req) => {
      const path = new URL(req.url).pathname;
      return (
        path.startsWith('/basic-auth/') ||
        path === '/bearer' ||
        path.startsWith('/digest-auth/') ||
        path.startsWith('/hidden-basic-auth/')
      );
    });
    expect(authRequests).toHaveLength(6);

    for (const req of authRequests) {
      const tab = toRequestTab(req);
      expect(validator.validate(tab).isValid).toBe(true);

      const prepared = await preparation.prepare(tab);
      const result = await runner.execute(tab, 15000, prepared);
      const pathname = new URL(req.url).pathname;

      if (pathname.startsWith('/hidden-basic-auth/')) {
        expect(result.status).toBe(404);
      } else if (pathname.startsWith('/digest-auth/')) {
        expect(result.status).toBe(401);
        expect(result.headers['www-authenticate']).toContain('Digest');
      } else if (pathname === '/basic-auth/user/paswd') {
        expect(result.status).toBe(401);
        expect(result.data).toBeNull();
      } else {
        expect(result.status).toBe(401);
        expect(result.data).toBe('');
      }
    }

    const basicCurl = authRequests[0];
    const bearerCurl = authRequests.find((r) => new URL(r.url).pathname === '/bearer');
    const hiddenCurl = authRequests.find((r) =>
      new URL(r.url).pathname.startsWith('/hidden-basic-auth/'),
    );

    expect(basicCurl).toBeDefined();
    expect(bearerCurl).toBeDefined();
    expect(hiddenCurl).toBeDefined();
    if (!basicCurl || !bearerCurl || !hiddenCurl) {
      return;
    }

    const basicTab: RequestTab = {
      ...toRequestTab(basicCurl),
      auth: { type: 'basic', username: 'user', password: 'paswd', enabled: true },
    };
    const basicRes = await runner.execute(basicTab, 15000, await preparation.prepare(basicTab));
    expect(basicRes.status).toBe(200);
    expect(basicRes.data).toEqual({ authenticated: true, user: 'user' });

    const bearerTab: RequestTab = {
      ...toRequestTab(bearerCurl),
      headers: [],
      auth: { type: 'bearer', token: 'test', prefix: 'Bearer', enabled: true },
    };
    const bearerRes = await runner.execute(bearerTab, 15000, await preparation.prepare(bearerTab));
    expect(bearerRes.status).toBe(200);
    expect(bearerRes.data).toEqual({ authenticated: true, token: 'test' });

    const hiddenTab: RequestTab = {
      ...toRequestTab(hiddenCurl),
      auth: { type: 'basic', username: 'user', password: 'passwd', enabled: true },
    };
    const hiddenRes = await runner.execute(hiddenTab, 15000, await preparation.prepare(hiddenTab));
    expect(hiddenRes.status).toBe(200);
    expect(hiddenRes.data).toEqual({ authenticated: true, user: 'user' });
  });

  it('deve validar os 4 endpoints de cookies (/cookies, delete, set e set/name/value)', async () => {
    const cookieRequests = parsedRequests.filter((req) =>
      new URL(req.url).pathname.startsWith('/cookies'),
    );
    expect(cookieRequests).toHaveLength(4);

    for (const req of cookieRequests) {
      const tab = toRequestTab(req);
      expect(validator.validate(tab).isValid).toBe(true);

      const prepared = await preparation.prepare(tab);
      const result = await runner.execute(tab, 15000, prepared);
      expect(result.status).toBe(200);

      const pathname = new URL(req.url).pathname;
      if (pathname === '/cookies/set/name/value') {
        expect(result.data).toEqual({ cookies: { name: 'value' } });
        expect(result.headers['set-cookie']).toContain('name=value');
      } else {
        expect(result.data).toEqual({ cookies: {} });
      }
    }
  });

  it('deve validar resposta text/plain (/base64) e binaria application/octet-stream (/bytes/3)', async () => {
    const base64Curl = parsedRequests.find((req) =>
      new URL(req.url).pathname.startsWith('/base64/'),
    );
    const bytesCurl = parsedRequests.find((req) =>
      new URL(req.url).pathname.startsWith('/bytes/'),
    );

    expect(base64Curl).toBeDefined();
    expect(bytesCurl).toBeDefined();
    if (!base64Curl || !bytesCurl) {
      return;
    }

    const base64Tab = toRequestTab(base64Curl);
    const base64Res = await runner.execute(base64Tab, 15000, await preparation.prepare(base64Tab));
    expect(base64Res.status).toBe(200);
    expect(base64Res.data).toBe('HTTPBIN is awesome');
    expect(base64Res.headers['content-type']).toContain('text/plain');

    const bytesTab = toRequestTab(bytesCurl);
    const bytesRes = await runner.execute(bytesTab, 15000, await preparation.prepare(bytesTab));
    expect(bytesRes.status).toBe(200);
    expect(bytesRes.headers['content-type']).toContain('application/octet-stream');
    expect(bytesRes.sizeBytes).toBe(3);
  });

  it('deve executar todos os 22 curls em lote via CollectionRunnerService e contabilizar relatorio', async () => {
    const collection: Collection = {
      id: 'col-httpbin-curls',
      name: 'Httpbin cURLs',
      items: parsedRequests.map((req) => ({
        id: `item-${req.index.toString()}`,
        name: req.name,
        type: 'request' as const,
        method: req.method,
        url: req.url,
        headers: Object.fromEntries(req.headers.map((h) => [h.key, h.value])),
        ...(req.body !== undefined ? { body: req.body } : {}),
      })),
    };

    const collectionRunner = new CollectionRunnerService(mockFetch);
    const report = await collectionRunner.run(collection);

    expect(report.total).toBe(22);
    expect(report.passed).toBe(16);
    expect(report.failed).toBe(6);
  });
});
