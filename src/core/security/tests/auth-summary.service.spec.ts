import { describe, expect, it } from 'vitest';
import { AuthSummaryService } from '../auth-summary.service';

describe('AuthSummaryService', () => {
  const service = new AuthSummaryService();

  it('should summarize undefined, none, and inherit auth configs as unconfigured', () => {
    expect(service.summarize(undefined)).toEqual({
      label: 'No Auth',
      detail: 'Nenhuma autenticação configurada',
      isConfigured: false,
    });
    expect(service.summarize(null)).toEqual({
      label: 'No Auth',
      detail: 'Nenhuma autenticação configurada',
      isConfigured: false,
    });
    expect(service.summarize({ type: 'none' })).toEqual({
      label: 'No Auth',
      detail: 'Nenhuma autenticação configurada',
      isConfigured: false,
    });
    expect(service.summarize({ type: 'inherit' })).toEqual({
      label: 'Herdar da Coleção',
      detail: 'Utiliza as credenciais definidas na coleção pai',
      isConfigured: false,
    });
  });

  it('should summarize bearer, basic, apiKey, oauth2, and custom auth configs cleanly without exposing raw secrets', () => {
    expect(service.summarize({ type: 'bearer', token: 'secret-123', prefix: 'Token', enabled: true })).toEqual({
      label: 'Bearer Token',
      detail: 'Prefixo Token configurado',
      isConfigured: true,
    });

    expect(service.summarize({ type: 'bearer', token: '', enabled: true })).toEqual({
      label: 'Bearer Token',
      detail: 'Token ainda não preenchido',
      isConfigured: false,
    });

    expect(service.summarize({ type: 'basic', username: 'dino-admin', password: 'secret', enabled: true })).toEqual({
      label: 'Basic Auth',
      detail: 'Usuário: dino-admin',
      isConfigured: true,
    });

    expect(service.summarize({ type: 'basic', username: '', password: '', enabled: true })).toEqual({
      label: 'Basic Auth',
      detail: 'Credenciais não preenchidas',
      isConfigured: false,
    });

    expect(service.summarize({ type: 'apiKey', key: 'X-API-Key', value: '123', addTo: 'query', enabled: true })).toEqual({
      label: 'API Key',
      detail: 'X-API-Key (query)',
      isConfigured: true,
    });

    expect(service.summarize({ type: 'apiKey', key: '', value: '', addTo: 'header', enabled: true })).toEqual({
      label: 'API Key',
      detail: 'Chave não preenchida',
      isConfigured: false,
    });

    expect(service.summarize({
      type: 'oauth2',
      grantType: 'authorization_code',
      tokenUrl: 'https://auth.dino.dev/token',
      clientId: 'client-1',
      enabled: true,
    })).toEqual({
      label: 'OAuth 2.0',
      detail: 'Authorization Code (client-1)',
      isConfigured: true,
    });

    expect(service.summarize({
      type: 'oauth2',
      grantType: 'client_credentials',
      tokenUrl: '',
      clientId: '',
      enabled: true,
    })).toEqual({
      label: 'OAuth 2.0',
      detail: 'Client Credentials',
      isConfigured: false,
    });

    expect(service.summarize({
      type: 'custom',
      headers: [{ id: '1', key: 'X-Custom', value: 'abc', enabled: true }],
      params: [],
      enabled: true,
    })).toEqual({
      label: 'Custom Auth',
      detail: '1 header(s), 0 param(s)',
      isConfigured: true,
    });

    expect(service.summarize({
      type: 'custom',
      headers: [],
      params: [],
      enabled: true,
    })).toEqual({
      label: 'Custom Auth',
      detail: '0 header(s), 0 param(s)',
      isConfigured: false,
    });
  });
});
