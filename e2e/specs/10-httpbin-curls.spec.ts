import { resolve } from 'node:path';
import { expect, test } from '../fixtures';
import { CurlFileParserService, HttpbinMockService } from '../helpers';

const CURL_FILE_PATH = resolve(process.cwd(), 'scripts', 'arquivos_testes.http');
const curlParser = new CurlFileParserService();
const httpbinMock = new HttpbinMockService();
const parsedRequests = curlParser.parseFile(CURL_FILE_PATH);

test.describe('Coleção de cURLs httpbin (scripts/arquivos_testes.http)', () => {
  test.beforeEach(async ({ page, appPage }) => {
    await page.route('https://httpbin.org/**', async (route) => {
      const request = route.request();
      const mock = httpbinMock.buildResponse(
        request.method(),
        request.url(),
        request.headers(),
        request.postData() ?? undefined,
      );

      await route.fulfill({
        status: mock.status,
        headers: mock.headers,
        ...(mock.contentType !== undefined ? { contentType: mock.contentType } : {}),
        body: mock.body instanceof Uint8Array ? Buffer.from(mock.body) : mock.body,
      });
    });

    await appPage.goto();
  });

  test('deve executar todos os 10 curls /anything com seus metodos HTTP e headers', async ({
    page,
    requestBuilderPage,
    responseViewerPage,
  }) => {
    const anythingRequests = parsedRequests.filter((req) =>
      new URL(req.url).pathname.startsWith('/anything'),
    );
    expect(anythingRequests).toHaveLength(10);

    await requestBuilderPage.clearParams();

    for (const req of anythingRequests) {
      await requestBuilderPage.setMethod(req.method);
      await requestBuilderPage.setUrl(req.url);
      await requestBuilderPage.clearHeaders();
      for (const header of req.headers) {
        await requestBuilderPage.addHeader(header);
      }

      if (req.body !== undefined) {
        await requestBuilderPage.setBodyText(req.body);
      } else {
        await requestBuilderPage.setBodyType('none');
      }

      await Promise.all([
        page.waitForResponse(
          (res) => res.url() === req.url && res.request().method() === req.method,
        ),
        requestBuilderPage.sendRequest(),
      ]);

      await responseViewerPage.waitForResponse();
      await expect(page.locator('.request-url-bar button:has-text("Enviar")')).toBeVisible();

      const statusText = await responseViewerPage.getStatusText();
      expect(statusText).toContain('200');

      const expectedPath = new URL(req.url).pathname;
      await expect
        .poll(async () => await responseViewerPage.getBodyText())
        .toContain(expectedPath);

      const bodyText = await responseViewerPage.getBodyText();
      expect(bodyText).toContain(`"method": "${req.method}"`);
    }
  });

  test('deve executar os 6 curls de autenticacao e exibir status 401 e 404 esperados', async ({
    page,
    requestBuilderPage,
    responseViewerPage,
  }) => {
    const authRequests = parsedRequests.filter((req) => {
      const pathname = new URL(req.url).pathname;
      return (
        pathname.startsWith('/basic-auth/') ||
        pathname === '/bearer' ||
        pathname.startsWith('/digest-auth/') ||
        pathname.startsWith('/hidden-basic-auth/')
      );
    });
    expect(authRequests).toHaveLength(6);

    await requestBuilderPage.clearParams();

    for (const req of authRequests) {
      await requestBuilderPage.setMethod(req.method);
      await requestBuilderPage.setUrl(req.url);
      await requestBuilderPage.clearHeaders();
      for (const header of req.headers) {
        await requestBuilderPage.addHeader(header);
      }

      await Promise.all([
        page.waitForResponse(
          (res) => res.url() === req.url && res.request().method() === req.method,
        ),
        requestBuilderPage.sendRequest(),
      ]);

      await responseViewerPage.waitForResponse();
      await expect(page.locator('.request-url-bar button:has-text("Enviar")')).toBeVisible();

      const pathname = new URL(req.url).pathname;
      const expectedStatus = pathname.startsWith('/hidden-basic-auth/') ? '404' : '401';
      await expect
        .poll(async () => await responseViewerPage.getStatusText())
        .toContain(expectedStatus);
    }
  });

  test('deve executar os 4 curls de cookies e exibir payloads JSON correspondentes', async ({
    page,
    requestBuilderPage,
    responseViewerPage,
  }) => {
    const cookieRequests = parsedRequests.filter((req) =>
      new URL(req.url).pathname.startsWith('/cookies'),
    );
    expect(cookieRequests).toHaveLength(4);

    await requestBuilderPage.clearParams();

    for (const req of cookieRequests) {
      await requestBuilderPage.setMethod(req.method);
      await requestBuilderPage.setUrl(req.url);
      await requestBuilderPage.clearHeaders();
      for (const header of req.headers) {
        await requestBuilderPage.addHeader(header);
      }

      await Promise.all([
        page.waitForResponse(
          (res) => res.url() === req.url && res.request().method() === req.method,
        ),
        requestBuilderPage.sendRequest(),
      ]);

      await responseViewerPage.waitForResponse();
      await expect(page.locator('.request-url-bar button:has-text("Enviar")')).toBeVisible();

      const statusText = await responseViewerPage.getStatusText();
      expect(statusText).toContain('200');

      const pathname = new URL(req.url).pathname;
      if (pathname === '/cookies/set/name/value') {
        await expect
          .poll(async () => await responseViewerPage.getBodyText())
          .toContain('"name": "value"');
      } else {
        await expect
          .poll(async () => await responseViewerPage.getBodyText())
          .toContain('"cookies"');
      }
    }
  });

  test('deve executar os curls de base64 (text/plain) e bytes (octet-stream)', async ({
    page,
    requestBuilderPage,
    responseViewerPage,
  }) => {
    const base64Req = parsedRequests.find((req) =>
      new URL(req.url).pathname.startsWith('/base64/'),
    );
    const bytesReq = parsedRequests.find((req) =>
      new URL(req.url).pathname.startsWith('/bytes/'),
    );

    expect(base64Req).toBeDefined();
    expect(bytesReq).toBeDefined();
    if (!base64Req || !bytesReq) {
      return;
    }

    await requestBuilderPage.clearParams();

    await requestBuilderPage.setMethod(base64Req.method);
    await requestBuilderPage.setUrl(base64Req.url);
    await requestBuilderPage.clearHeaders();
    for (const header of base64Req.headers) {
      await requestBuilderPage.addHeader(header);
    }

    await Promise.all([
      page.waitForResponse((res) => res.url() === base64Req.url),
      requestBuilderPage.sendRequest(),
    ]);

    await responseViewerPage.waitForResponse();
    await expect(page.locator('.request-url-bar button:has-text("Enviar")')).toBeVisible();
    expect(await responseViewerPage.getStatusText()).toContain('200');
    await expect
      .poll(async () => await responseViewerPage.getBodyText())
      .toContain('HTTPBIN is awesome');

    await requestBuilderPage.setMethod(bytesReq.method);
    await requestBuilderPage.setUrl(bytesReq.url);
    await requestBuilderPage.clearHeaders();
    for (const header of bytesReq.headers) {
      await requestBuilderPage.addHeader(header);
    }

    await Promise.all([
      page.waitForResponse((res) => res.url() === bytesReq.url),
      requestBuilderPage.sendRequest(),
    ]);

    await responseViewerPage.waitForResponse();
    await expect(page.locator('.request-url-bar button:has-text("Enviar")')).toBeVisible();
    expect(await responseViewerPage.getStatusText()).toContain('200');

    await responseViewerPage.openHeadersTab();
    await expect(page.locator('.response-meta-bar ~ div')).toContainText('application/octet-stream');
  });
});
