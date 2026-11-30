import { describe, it, expect } from 'vitest';
import { EnvironmentParserService } from '../environment-parser.service';
import { TREX_ENVIRONMENT_SCHEMA } from '../trex-environment-parser.service';

describe('EnvironmentParserService', () => {
  const parser = new EnvironmentParserService();

  it('should detect and parse Postman environment by _postman_variable_scope', () => {
    const json = JSON.stringify({
      name: 'Postman Scope Env',
      values: [{ key: 'baseUrl', value: 'https://api.local', enabled: true }],
      _postman_variable_scope: 'environment',
    });

    const result = parser.parse(json);
    expect(result.format).toBe('postman');
    expect(result.name).toBe('Postman Scope Env');
    expect(result.variables).toHaveLength(1);
  });

  it('should detect and parse Postman environment by shape without scope', () => {
    const json = JSON.stringify({
      name: 'Postman Shape Env',
      values: [{ key: 'apiKey', value: '123', enabled: true }],
    });

    const result = parser.parse(json);
    expect(result.format).toBe('postman');
    expect(result.name).toBe('Postman Shape Env');
  });

  it('should detect and parse Trex environment by schema', () => {
    const json = JSON.stringify({
      schema: TREX_ENVIRONMENT_SCHEMA,
      name: 'Trex Schema Env',
      variables: [{ key: 'host', value: 'localhost', enabled: true }],
    });

    const result = parser.parse(json);
    expect(result.format).toBe('trex');
    expect(result.name).toBe('Trex Schema Env');
  });

  it('should detect and parse Trex environment by shape without schema', () => {
    const json = JSON.stringify({
      name: 'Trex Shape Env',
      variables: [{ key: 'host', value: 'localhost', enabled: true }],
    });

    const result = parser.parse(json);
    expect(result.format).toBe('trex');
    expect(result.name).toBe('Trex Shape Env');
  });

  it('should throw error on invalid JSON', () => {
    expect(() => parser.parse('{ invalid')).toThrow('Invalid JSON format');
  });

  it('should throw error on primitive or unsupported JSON formats', () => {
    expect(() => parser.parse('null')).toThrow('Unsupported environment format');
    expect(() => parser.parse('"string"')).toThrow('Unsupported environment format');
    expect(() => parser.parse(JSON.stringify({ info: { name: 'Col' }, item: [] }))).toThrow(
      'Unsupported environment format',
    );
  });
});
