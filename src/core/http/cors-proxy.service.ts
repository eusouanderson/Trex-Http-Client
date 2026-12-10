import type { CorsProxyConfig, ICorsProxyService } from './interfaces';
import { TrexError } from './trex-errors';

class CorsProxyService implements ICorsProxyService {
  public resolveTargetUrl = (
    targetUrl: string,
    config?: CorsProxyConfig,
  ): string => {
    if (config?.enabled !== true) {
      return targetUrl;
    }

    const proxyBase = config.url.trim();
    if (
      proxyBase.length === 0 ||
      !/^https?:\/\//i.test(targetUrl) ||
      !this.isValidProxyUrl(proxyBase)
    ) {
      return targetUrl;
    }

    const placeholderIndex = proxyBase.indexOf('{url}');
    if (placeholderIndex >= 0) {
      const prefix = proxyBase.slice(0, placeholderIndex);
      if (targetUrl.startsWith(prefix)) {
        return targetUrl;
      }
      return proxyBase.replace('{url}', encodeURIComponent(targetUrl));
    }

    if (targetUrl.startsWith(proxyBase)) {
      return targetUrl;
    }

    if (proxyBase.endsWith('=') || proxyBase.endsWith('?')) {
      return `${proxyBase}${encodeURIComponent(targetUrl)}`;
    }

    const normalizedBase = proxyBase.endsWith('/') ? proxyBase : `${proxyBase}/`;
    return `${normalizedBase}${targetUrl}`;
  };

  public isValidProxyUrl = (proxyUrl: string): boolean => {
    const trimmed = proxyUrl.trim();
    if (trimmed.length === 0) {
      return true;
    }

    const candidate = trimmed.replace('{url}', 'TARGET');
    try {
      const parsed = new URL(candidate);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  public isLikelyCorsError = (
    error: unknown,
    targetUrl: string,
    currentOrigin?: string,
  ): boolean => {
    if (
      !(error instanceof TrexError) ||
      error.code !== 'NETWORK_ERROR' ||
      !(error.cause instanceof TypeError)
    ) {
      return false;
    }

    if (!/^https?:\/\//i.test(targetUrl)) {
      return false;
    }

    const origin =
      currentOrigin ??
      (typeof window !== 'undefined' ? window.location.origin : '');
    if (origin.length === 0 || origin === 'null') {
      return false;
    }

    try {
      return new URL(targetUrl).origin !== origin;
    } catch {
      return false;
    }
  };
}

export { CorsProxyService };
