import { describe, expect, it } from 'vitest';
import { CurlGeneratorService } from '../curl-generator.service';
import { RequestPreparationService } from '../request-preparation.service';
import type { RequestTab } from '../interfaces';
import type { Environment } from '../../environments/interfaces';
import type { Collection } from '../../collections/interfaces';
import { createDefaultAuthRegistry } from '../../../core/security';
import { VariableResolverService } from '../../../core/variables';

describe('CurlGeneratorService', () => {
  const authRegistry = createDefaultAuthRegistry();
  const variableResolver = new VariableResolverService();
  const preparationService = new RequestPreparationService(authRegistry, variableResolver);
  const service = new CurlGeneratorService(preparationService);

  it('should generate multiline curl command with interpolated env variables and query params', async () => {
    const tab: RequestTab = {
      id: 'tab-1',
      name: 'List Users',
      method: 'GET',
      url: '{{baseUrl}}/users',
      params: [
        { id: 'p1', key: 'limit', value: '10', enabled: true },
        { id: 'p2', key: 'disabled', value: 'yes', enabled: false },
      ],
      headers: [
        { id: 'h1', key: 'Accept', value: 'application/json', enabled: true },
      ],
      bodyType: 'none',
      body: '',
      isDirty: false,
    };

    const environment: Environment = {
      id: 'env-1',
      name: 'Local',
      createdAt: 1,
      updatedAt: 1,
      variables: [
        { id: 'v1', key: 'baseUrl', value: 'https://api.trex.dev', enabled: true },
      ],
    };

    const result = await service.generate(tab, { environment });

    expect(result.resolvedUrl).toBe('https://api.trex.dev/users?limit=10');
    expect(result.hasSecrets).toBe(false);
    expect(result.command).toBe(
      [
        "curl -X GET 'https://api.trex.dev/users?limit=10'",
        "  -H 'Accept: application/json'",
      ].join(' \\\n'),
    );
  });

  it('should generate single-line curl with JSON body and default Content-Type header', async () => {
    const tab: RequestTab = {
      id: 'tab-2',
      name: 'Create Dino',
      method: 'POST',
      url: 'https://api.trex.dev/dinos',
      params: [],
      headers: [],
      bodyType: 'json',
      body: '{"name":"T-Rex"}',
      isDirty: false,
    };

    const result = await service.generate(tab, undefined, { multiline: false });

    expect(result.command).toBe(
      'curl -X POST \'https://api.trex.dev/dinos\' -H \'Content-Type: application/json\' --data-raw \'{"name":"T-Rex"}\'',
    );
  });

  it('should respect existing case-insensitive Content-Type header and handle text body with single quotes', async () => {
    const tab: RequestTab = {
      id: 'tab-3',
      name: 'Text Body',
      method: 'PUT',
      url: 'https://api.trex.dev/notes',
      params: [],
      headers: [
        { id: 'h1', key: 'content-type', value: 'text/markdown', enabled: true },
      ],
      bodyType: 'text',
      body: "it's working",
      isDirty: false,
    };

    const result = await service.generate(tab, undefined, { multiline: false });

    expect(result.command).toBe(
      "curl -X PUT 'https://api.trex.dev/notes' -H 'content-type: text/markdown' --data-raw 'it'\\''s working'",
    );

    const plainTextTab: RequestTab = {
      ...tab,
      headers: [],
      body: 'hello world',
    };
    const plainResult = await service.generate(plainTextTab, undefined, { multiline: false });
    expect(plainResult.command).toContain("-H 'Content-Type: text/plain'");
  });

  it('should support masking and unmasking secrets from effective auth', async () => {
    const collection: Collection = {
      id: 'col-1',
      name: 'API',
      auth: {
        type: 'bearer',
        token: 'super-secret-jwt',
        enabled: true,
      },
      items: [],
    };

    const tab: RequestTab = {
      id: 'tab-4',
      name: 'Auth Req',
      method: 'GET',
      url: 'https://api.trex.dev/me',
      params: [],
      headers: [],
      bodyType: 'none',
      body: '',
      auth: { type: 'inherit' },
      isDirty: false,
    };

    const unmasked = await service.generate(tab, { collection }, { maskSecrets: false });
    expect(unmasked.hasSecrets).toBe(true);
    expect(unmasked.command).toContain("Authorization: Bearer super-secret-jwt");

    const masked = await service.generate(tab, { collection }, { maskSecrets: true });
    expect(masked.hasSecrets).toBe(true);
    expect(masked.command).not.toContain('super-secret-jwt');
    expect(masked.command).toContain('Authorization: Bearer ••••••••');
  });
});
