import { afterEach, describe, expect, it, vi } from 'vitest';
import { CorsProxyService } from '../cors-proxy.service';
import { TrexError } from '../trex-errors';

describe('CorsProxyService', () => {
  const service = new CorsProxyService();

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('resolveTargetUrl', () => {
    it('should return original URL when config is undefined, disabled or empty', () => {
      const target = 'https://github.com/eusouanderson?tab=repositories&limit=10';

      expect(service.resolveTargetUrl(target)).toBe(target);
      expect(service.resolveTargetUrl(target, { enabled: false, url: 'https://proxy.dev/?url={url}' })).toBe(target);
      expect(service.resolveTargetUrl(target, { enabled: true, url: '   ' })).toBe(target);
    });

    it('should return original URL for relative paths or invalid proxy URL', () => {
      expect(service.resolveTargetUrl('/api/dinosaurs', { enabled: true, url: 'https://proxy.dev/' })).toBe('/api/dinosaurs');
      expect(service.resolveTargetUrl('https://api.dino.dev/items', { enabled: true, url: 'not-a-valid-url' })).toBe('https://api.dino.dev/items');
    });

    it('should replace {url} placeholder with encoded target URL', () => {
      const target = 'https://github.com/eusouanderson?tab=repositories&limit=10';
      const resolved = service.resolveTargetUrl(target, {
        enabled: true,
        url: 'https://proxy.dev/?url={url}',
      });

      expect(resolved).toBe(
        `https://proxy.dev/?url=${encodeURIComponent(target)}`,
      );
    });

    it('should not double-wrap when target URL already starts with proxy prefix', () => {
      const proxied = 'https://proxy.dev/?url=https%3A%2F%2Fapi.dino.dev';
      expect(
        service.resolveTargetUrl(proxied, {
          enabled: true,
          url: 'https://proxy.dev/?url={url}',
        }),
      ).toBe(proxied);

      const prefixedTarget = 'https://proxy.dev/https://api.dino.dev';
      expect(
        service.resolveTargetUrl(prefixedTarget, {
          enabled: true,
          url: 'https://proxy.dev/',
        }),
      ).toBe(prefixedTarget);

      expect(
        service.resolveTargetUrl('https://api.dino.dev/x', {
          enabled: true,
          url: '{url}',
        }),
      ).toBe('https://api.dino.dev/x');
    });

    it('should append encoded target URL when proxy ends with = or ?', () => {
      const target = 'https://api.dino.dev/search?q=trex';

      expect(
        service.resolveTargetUrl(target, {
          enabled: true,
          url: 'https://proxy.dev/?target=',
        }),
      ).toBe(`https://proxy.dev/?target=${encodeURIComponent(target)}`);

      expect(
        service.resolveTargetUrl(target, {
          enabled: true,
          url: 'https://proxy.dev/?',
        }),
      ).toBe(`https://proxy.dev/?${encodeURIComponent(target)}`);
    });

    it('should concatenate prefix proxy with single slash when no query template is present', () => {
      const target = 'https://api.dino.dev/fossils';

      expect(
        service.resolveTargetUrl(target, {
          enabled: true,
          url: 'https://proxy.dev/',
        }),
      ).toBe('https://proxy.dev/https://api.dino.dev/fossils');

      expect(
        service.resolveTargetUrl(target, {
          enabled: true,
          url: 'http://localhost:8010/proxy',
        }),
      ).toBe('http://localhost:8010/proxy/https://api.dino.dev/fossils');
    });
  });

  describe('isValidProxyUrl', () => {
    it('should accept empty string, http, https and {url} template URLs', () => {
      expect(service.isValidProxyUrl('')).toBe(true);
      expect(service.isValidProxyUrl('   ')).toBe(true);
      expect(service.isValidProxyUrl('http://localhost:8010/proxy')).toBe(true);
      expect(service.isValidProxyUrl('https://my-worker.workers.dev/?url={url}')).toBe(true);
    });

    it('should reject invalid URLs and unsupported protocols', () => {
      expect(service.isValidProxyUrl('not-a-url')).toBe(false);
      expect(service.isValidProxyUrl('ftp://proxy.dev')).toBe(false);
      expect(service.isValidProxyUrl('javascript:alert(1)')).toBe(false);
    });
  });

  describe('isLikelyCorsError', () => {
    it('should return true for TrexError NETWORK_ERROR with TypeError cause and cross-origin URL', () => {
      const err = new TrexError('Failed to fetch', {
        code: 'NETWORK_ERROR',
        cause: new TypeError('Failed to fetch'),
      });

      expect(
        service.isLikelyCorsError(
          err,
          'https://github.com/eusouanderson?tab=repositories&limit=10',
          'https://eusouanderson.github.io',
        ),
      ).toBe(true);

      expect(
        service.isLikelyCorsError(err, 'https://github.com/eusouanderson'),
      ).toBe(true);
    });

    it('should return false when error is not a network TypeError or URL is invalid/same-origin', () => {
      const timeoutErr = new TrexError('Request timed out', {
        code: 'TIMEOUT',
        cause: new TypeError('aborted'),
      });
      const nonTypeErr = new TrexError('Network error', {
        code: 'NETWORK_ERROR',
        cause: new Error('offline'),
      });
      const networkTypeErr = new TrexError('Failed to fetch', {
        code: 'NETWORK_ERROR',
        cause: new TypeError('Failed to fetch'),
      });

      expect(service.isLikelyCorsError(new Error('plain'), 'https://github.com', 'https://app.dev')).toBe(false);
      expect(service.isLikelyCorsError(timeoutErr, 'https://github.com', 'https://app.dev')).toBe(false);
      expect(service.isLikelyCorsError(nonTypeErr, 'https://github.com', 'https://app.dev')).toBe(false);
      expect(service.isLikelyCorsError(networkTypeErr, '/relative/path', 'https://app.dev')).toBe(false);
      expect(service.isLikelyCorsError(networkTypeErr, 'https://app.dev/api', 'https://app.dev')).toBe(false);
      expect(service.isLikelyCorsError(networkTypeErr, 'https://github.com', 'null')).toBe(false);
      expect(service.isLikelyCorsError(networkTypeErr, 'https://github.com', '')).toBe(false);
      expect(service.isLikelyCorsError(networkTypeErr, 'https://[invalid', 'https://app.dev')).toBe(false);

      vi.stubGlobal('window', undefined);
      expect(service.isLikelyCorsError(networkTypeErr, 'https://github.com')).toBe(false);
    });
  });
});
