import type { IHttpbinMockService, MockHttpbinResponse } from '../interfaces';

class HttpbinMockService implements IHttpbinMockService {
  private readonly normalizeHeaders = (
    headers: Record<string, string>,
  ): Record<string, string> => {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
      normalized[key.toLowerCase()] = value;
    }
    return normalized;
  };

  private readonly hasValidBasicAuth = (
    authHeader: string | undefined,
    user: string,
    password: string,
  ): boolean => {
    const expected = `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;
    return authHeader === expected;
  };

  public buildResponse = (
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: string,
  ): MockHttpbinResponse => {
    const upperMethod = method.toUpperCase();
    const normalizedHeaders = this.normalizeHeaders(headers);
    const parsedUrl = new URL(url);
    const pathname = parsedUrl.pathname;
    const baseHeaders: Record<string, string> = {
      'access-control-allow-origin': '*',
    };

    if (pathname === '/anything' || pathname.startsWith('/anything/')) {
      return {
        status: 200,
        statusText: 'OK',
        contentType: 'application/json',
        headers: baseHeaders,
        body: JSON.stringify({
          method: upperMethod,
          url,
          path: pathname,
          headers: normalizedHeaders,
          data: body ?? '',
        }),
      };
    }

    if (pathname.startsWith('/basic-auth/')) {
      const segments = pathname.slice('/basic-auth/'.length).split('/');
      const user = segments[0] ?? '';
      const password = segments[1] ?? '';
      if (this.hasValidBasicAuth(normalizedHeaders.authorization, user, password)) {
        return {
          status: 200,
          statusText: 'OK',
          contentType: 'application/json',
          headers: baseHeaders,
          body: JSON.stringify({ authenticated: true, user }),
        };
      }
      return {
        status: 401,
        statusText: 'Unauthorized',
        headers: {
          ...baseHeaders,
          'www-authenticate': 'Basic realm="Fake Realm"',
        },
        body: '',
      };
    }

    if (pathname === '/bearer') {
      const auth = normalizedHeaders.authorization ?? '';
      if (auth.startsWith('Bearer ') && auth.slice('Bearer '.length).trim().length > 0) {
        return {
          status: 200,
          statusText: 'OK',
          contentType: 'application/json',
          headers: baseHeaders,
          body: JSON.stringify({
            authenticated: true,
            token: auth.slice('Bearer '.length).trim(),
          }),
        };
      }
      return {
        status: 401,
        statusText: 'Unauthorized',
        contentType: 'text/html; charset=utf-8',
        headers: {
          ...baseHeaders,
          'www-authenticate': 'bearer',
        },
        body: '',
      };
    }

    if (pathname.startsWith('/digest-auth/')) {
      return {
        status: 401,
        statusText: 'Unauthorized',
        contentType: 'text/html; charset=utf-8',
        headers: {
          ...baseHeaders,
          'www-authenticate': 'Digest realm="me@kennethreitz.com", qop="auth", algorithm="MD5"',
        },
        body: '',
      };
    }

    if (pathname.startsWith('/hidden-basic-auth/')) {
      const segments = pathname.slice('/hidden-basic-auth/'.length).split('/');
      const user = segments[0] ?? '';
      const password = segments[1] ?? '';
      if (this.hasValidBasicAuth(normalizedHeaders.authorization, user, password)) {
        return {
          status: 200,
          statusText: 'OK',
          contentType: 'application/json',
          headers: baseHeaders,
          body: JSON.stringify({ authenticated: true, user }),
        };
      }
      return {
        status: 404,
        statusText: 'Not Found',
        contentType: 'text/html; charset=utf-8',
        headers: baseHeaders,
        body: '',
      };
    }

    if (pathname === '/cookies' || pathname === '/cookies/delete' || pathname === '/cookies/set') {
      return {
        status: 200,
        statusText: 'OK',
        contentType: 'application/json',
        headers: baseHeaders,
        body: JSON.stringify({ cookies: {} }),
      };
    }

    if (pathname.startsWith('/cookies/set/')) {
      const segments = pathname.slice('/cookies/set/'.length).split('/');
      const cookieName = segments[0] ?? '';
      const cookieValue = segments[1] ?? '';
      return {
        status: 200,
        statusText: 'OK',
        contentType: 'application/json',
        headers: {
          ...baseHeaders,
          'set-cookie': `${cookieName}=${cookieValue}; Path=/`,
        },
        body: JSON.stringify({ cookies: { [cookieName]: cookieValue } }),
      };
    }

    if (pathname.startsWith('/base64/')) {
      const encoded = pathname.slice('/base64/'.length);
      const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
      return {
        status: 200,
        statusText: 'OK',
        contentType: 'text/plain; charset=utf-8',
        headers: baseHeaders,
        body: decoded,
      };
    }

    if (pathname.startsWith('/bytes/')) {
      const rawCount = Number(pathname.slice('/bytes/'.length));
      const count = Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
      const bytes = new Uint8Array(count);
      for (let i = 0; i < count; i += 1) {
        bytes[i] = (i + 1) % 256;
      }
      return {
        status: 200,
        statusText: 'OK',
        contentType: 'application/octet-stream',
        headers: baseHeaders,
        body: bytes,
      };
    }

    return {
      status: 404,
      statusText: 'Not Found',
      contentType: 'text/plain; charset=utf-8',
      headers: baseHeaders,
      body: 'Not Found',
    };
  };
}

export { HttpbinMockService };
