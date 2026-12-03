import { describe, expect, it } from 'vitest';
import { PostmanAuthMapperService } from '../postman-auth-mapper.service';

describe('PostmanAuthMapperService', () => {
  const mapper = new PostmanAuthMapperService();

  it('should return undefined when auth is missing or unknown', () => {
    expect(mapper.map(undefined)).toBeUndefined();
    expect(mapper.map(null)).toBeUndefined();
    expect(mapper.map({ type: 'digest' })).toBeUndefined();
  });

  it('should map noauth to none', () => {
    expect(mapper.map({ type: 'noauth' })).toEqual({ type: 'none' });
  });

  it('should map bearer auth from array attributes and object map', () => {
    expect(
      mapper.map({
        type: 'bearer',
        bearer: [
          { key: 'token', value: '{{jwt_token}}' },
          { key: 'prefix', value: 'Token' },
        ],
      }),
    ).toEqual({
      type: 'bearer',
      token: '{{jwt_token}}',
      prefix: 'Token',
      enabled: true,
    });

    expect(
      mapper.map({
        type: 'bearer',
        bearer: { token: 'obj-token' },
      }),
    ).toEqual({
      type: 'bearer',
      token: 'obj-token',
      prefix: 'Bearer',
      enabled: true,
    });

    expect(mapper.map({ type: 'bearer' })).toEqual({
      type: 'bearer',
      token: '',
      prefix: 'Bearer',
      enabled: true,
    });
  });

  it('should map basic auth from array attributes and primitive values', () => {
    expect(
      mapper.map({
        type: 'basic',
        basic: [
          { key: 'username', value: 'admin' },
          { key: 'password', value: 12345 },
        ],
      }),
    ).toEqual({
      type: 'basic',
      username: 'admin',
      password: '12345',
      enabled: true,
    });
  });

  it('should map apikey auth for header and query placements', () => {
    expect(
      mapper.map({
        type: 'apikey',
        apikey: [
          { key: 'key', value: 'X-API-Key' },
          { key: 'value', value: 'my-key' },
          { key: 'in', value: 'query' },
        ],
      }),
    ).toEqual({
      type: 'apiKey',
      key: 'X-API-Key',
      value: 'my-key',
      addTo: 'query',
      enabled: true,
    });

    expect(
      mapper.map({
        type: 'apikey',
        apikey: [
          { key: 'key', value: 'Authorization' },
          { key: 'value', value: 'abc' },
        ],
      }),
    ).toEqual({
      type: 'apiKey',
      key: 'Authorization',
      value: 'abc',
      addTo: 'header',
      enabled: true,
    });
  });

  it('should map oauth2 auth with client_credentials and authorization_code grants', () => {
    expect(
      mapper.map({
        type: 'oauth2',
        oauth2: [
          { key: 'grant_type', value: 'authorization_code' },
          { key: 'accessTokenUrl', value: 'https://auth.dino.dev/token' },
          { key: 'authUrl', value: 'https://auth.dino.dev/authorize' },
          { key: 'clientId', value: 'cid' },
          { key: 'clientSecret', value: 'csecret' },
          { key: 'scope', value: 'read' },
          { key: 'accessToken', value: 'tok' },
        ],
      }),
    ).toEqual({
      type: 'oauth2',
      grantType: 'authorization_code',
      tokenUrl: 'https://auth.dino.dev/token',
      authUrl: 'https://auth.dino.dev/authorize',
      clientId: 'cid',
      clientSecret: 'csecret',
      scope: 'read',
      accessToken: 'tok',
      enabled: true,
    });

    expect(
      mapper.map({
        type: 'oauth2',
        oauth2: [
          { key: 'tokenUrl', value: 'https://auth.dino.dev/cc' },
          { key: 'clientId', value: 'cc-id' },
        ],
      }),
    ).toEqual({
      type: 'oauth2',
      grantType: 'client_credentials',
      tokenUrl: 'https://auth.dino.dev/cc',
      authUrl: '',
      clientId: 'cc-id',
      clientSecret: '',
      scope: '',
      accessToken: '',
      enabled: true,
    });
  });
});
