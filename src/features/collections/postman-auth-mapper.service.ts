import type { ApiKeyPlacement, AuthConfig, OAuth2GrantType } from '../../core/security/interfaces';
import type { PostmanAuth, PostmanAuthParams } from './interfaces';

class PostmanAuthMapperService {
  private readonly stringifyValue = (value: unknown): string => {
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number' || typeof value === 'boolean') {
      return value.toString();
    }
    return '';
  };

  private readonly readParam = (params: PostmanAuthParams | undefined, targetKey: string): string => {
    if (!params) {
      return '';
    }
    if (Array.isArray(params)) {
      const entry = params.find((attr) => attr.key === targetKey);
      return this.stringifyValue(entry?.value);
    }
    return this.stringifyValue(params[targetKey]);
  };

  public readonly map = (rawAuth?: PostmanAuth | null): AuthConfig | undefined => {
    if (!rawAuth || typeof rawAuth.type !== 'string') {
      return undefined;
    }

    const authType = rawAuth.type.toLowerCase();

    if (authType === 'noauth') {
      return { type: 'none' };
    }

    if (authType === 'bearer') {
      const token = this.readParam(rawAuth.bearer, 'token');
      const rawPrefix = this.readParam(rawAuth.bearer, 'prefix').trim();
      return {
        type: 'bearer',
        token,
        prefix: rawPrefix.length > 0 ? rawPrefix : 'Bearer',
        enabled: true,
      };
    }

    if (authType === 'basic') {
      return {
        type: 'basic',
        username: this.readParam(rawAuth.basic, 'username'),
        password: this.readParam(rawAuth.basic, 'password'),
        enabled: true,
      };
    }

    if (authType === 'apikey') {
      const placementRaw = this.readParam(rawAuth.apikey, 'in').toLowerCase();
      const addTo: ApiKeyPlacement = placementRaw === 'query' ? 'query' : 'header';
      return {
        type: 'apiKey',
        key: this.readParam(rawAuth.apikey, 'key'),
        value: this.readParam(rawAuth.apikey, 'value'),
        addTo,
        enabled: true,
      };
    }

    if (authType === 'oauth2') {
      const grantRaw = this.readParam(rawAuth.oauth2, 'grant_type').toLowerCase();
      const grantType: OAuth2GrantType =
        grantRaw === 'authorization_code' ? 'authorization_code' : 'client_credentials';
      const accessTokenUrl = this.readParam(rawAuth.oauth2, 'accessTokenUrl');
      const fallbackTokenUrl = this.readParam(rawAuth.oauth2, 'tokenUrl');
      return {
        type: 'oauth2',
        grantType,
        tokenUrl: accessTokenUrl.length > 0 ? accessTokenUrl : fallbackTokenUrl,
        authUrl: this.readParam(rawAuth.oauth2, 'authUrl'),
        clientId: this.readParam(rawAuth.oauth2, 'clientId'),
        clientSecret: this.readParam(rawAuth.oauth2, 'clientSecret'),
        scope: this.readParam(rawAuth.oauth2, 'scope'),
        accessToken: this.readParam(rawAuth.oauth2, 'accessToken'),
        enabled: true,
      };
    }

    return undefined;
  };
}

export { PostmanAuthMapperService };
