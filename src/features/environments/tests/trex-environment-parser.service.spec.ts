import { describe, it, expect } from 'vitest';
import { TrexEnvironmentParserService, TREX_ENVIRONMENT_SCHEMA } from '../trex-environment-parser.service';
import type { Environment } from '../interfaces';

describe('TrexEnvironmentParserService', () => {
  const parser = new TrexEnvironmentParserService();

  it('should parse a valid Trex environment JSON', () => {
    const trexEnvJson = JSON.stringify({
      schema: TREX_ENVIRONMENT_SCHEMA,
      name: 'Produção Trex',
      variables: [
        { key: 'baseUrl', value: 'https://api.trex.dev', enabled: true },
        { key: 'token', value: 'abc', enabled: false },
        { key: 'defaultEnabled', value: 'yes' },
        { key: 'missingValue' },
        { key: '   ', value: 'ignored', enabled: true },
      ],
    });

    const result = parser.parse(trexEnvJson);

    expect(result.name).toBe('Produção Trex');
    expect(result.format).toBe('trex');
    expect(result.variables).toEqual([
      { key: 'baseUrl', value: 'https://api.trex.dev', enabled: true },
      { key: 'token', value: 'abc', enabled: false },
      { key: 'defaultEnabled', value: 'yes', enabled: true },
      { key: 'missingValue', value: '', enabled: true },
    ]);
  });

  it('should serialize an Environment into native Trex JSON', () => {
    const environment: Environment = {
      id: 'env-1',
      name: 'Local',
      variables: [
        { id: 'v1', key: 'host', value: 'http://localhost:3000', enabled: true },
      ],
      createdAt: 1000,
      updatedAt: 2000,
    };

    const json = parser.serialize(environment);
    const parsed = parser.parse(json);

    expect(parsed.name).toBe('Local');
    expect(parsed.format).toBe('trex');
    expect(parsed.variables).toEqual([
      { key: 'host', value: 'http://localhost:3000', enabled: true },
    ]);
  });

  it('should throw error on invalid JSON string', () => {
    expect(() => parser.parse('not-json')).toThrow('Invalid Trex environment JSON');
  });

  it('should throw error when structure does not match Trex environment schema', () => {
    expect(() => parser.parse(JSON.stringify({ name: '', variables: [] }))).toThrow(
      'Invalid Trex environment structure',
    );
    expect(() => parser.parse(JSON.stringify({ name: 'Missing Vars' }))).toThrow(
      'Invalid Trex environment structure',
    );
  });
});
