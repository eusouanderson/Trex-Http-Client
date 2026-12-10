import type { AuthConfig, AuthSummary, IAuthSummaryService } from './interfaces';

class AuthSummaryService implements IAuthSummaryService {
  public readonly summarize = (auth?: AuthConfig | null): AuthSummary => {
    if (!auth || auth.type === 'none') {
      return {
        label: 'No Auth',
        detail: 'Nenhuma autenticação configurada',
        isConfigured: false,
      };
    }

    if (auth.type === 'inherit') {
      return {
        label: 'Herdar da Coleção',
        detail: 'Utiliza as credenciais definidas na coleção pai',
        isConfigured: false,
      };
    }

    if (auth.type === 'bearer') {
      const trimmedPrefix = (auth.prefix ?? '').trim();
      const prefix = trimmedPrefix.length > 0 ? trimmedPrefix : 'Bearer';
      const hasToken = auth.token.trim().length > 0;
      return {
        label: 'Bearer Token',
        detail: hasToken ? `Prefixo ${prefix} configurado` : 'Token ainda não preenchido',
        isConfigured: hasToken && auth.enabled,
      };
    }

    if (auth.type === 'basic') {
      const hasCredentials = auth.username.trim().length > 0 || auth.password.trim().length > 0;
      const usernameLabel = auth.username.trim().length > 0 ? auth.username.trim() : '(sem usuário)';
      return {
        label: 'Basic Auth',
        detail: hasCredentials ? `Usuário: ${usernameLabel}` : 'Credenciais não preenchidas',
        isConfigured: hasCredentials && auth.enabled,
      };
    }

    if (auth.type === 'apiKey') {
      const hasKey = auth.key.trim().length > 0;
      return {
        label: 'API Key',
        detail: hasKey ? `${auth.key.trim()} (${auth.addTo})` : 'Chave não preenchida',
        isConfigured: hasKey && auth.enabled,
      };
    }

    if (auth.type === 'oauth2') {
      const grantLabel = auth.grantType === 'authorization_code' ? 'Authorization Code' : 'Client Credentials';
      const hasClientId = auth.clientId.trim().length > 0;
      return {
        label: 'OAuth 2.0',
        detail: hasClientId ? `${grantLabel} (${auth.clientId.trim()})` : grantLabel,
        isConfigured: hasClientId && auth.tokenUrl.trim().length > 0 && auth.enabled,
      };
    }

    const enabledHeaders = auth.headers.filter((header) => header.enabled).length;
    const enabledParams = auth.params.filter((param) => param.enabled).length;
    return {
      label: 'Custom Auth',
      detail: `${enabledHeaders.toString()} header(s), ${enabledParams.toString()} param(s)`,
      isConfigured: (enabledHeaders > 0 || enabledParams > 0) && auth.enabled,
    };
  };
}

export { AuthSummaryService };
