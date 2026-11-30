import { describe, it, expect } from 'vitest';
import { PostmanEnvironmentParserService } from '../postman-environment-parser.service';

describe('PostmanEnvironmentParserService', () => {
  const parser = new PostmanEnvironmentParserService();

  it('should parse a valid Postman environment JSON including secret and empty values', () => {
    const postmanEnvJson = JSON.stringify({
      id: '0626bf1e-4907-5e4b-b977-0ee44f4dd03b',
      name: 'DMCS-5101 ACL - Local',
      values: [
        {
          key: 'baseUrl',
          value: 'https://parceiro.localhost',
          type: 'default',
          enabled: true,
        },
        {
          key: 'xsrf_token',
          value: '',
          type: 'secret',
          enabled: true,
        },
        {
          key: 'disabled_var',
          value: 'ignored',
          type: 'default',
          enabled: false,
        },
      ],
      _postman_variable_scope: 'environment',
    });

    const result = parser.parse(postmanEnvJson);

    expect(result.name).toBe('DMCS-5101 ACL - Local');
    expect(result.format).toBe('postman');
    expect(result.variables).toEqual([
      { key: 'baseUrl', value: 'https://parceiro.localhost', enabled: true },
      { key: 'xsrf_token', value: '', enabled: true },
      { key: 'disabled_var', value: 'ignored', enabled: false },
    ]);
  });

  it('should normalize missing or non-string values and filter empty keys', () => {
    const postmanEnvJson = JSON.stringify({
      name: 'Normalized Env',
      values: [
        { key: 'port', value: 8080 },
        { key: 'debug', value: true },
        { key: 'emptyVal', value: null },
        { key: 'missingVal' },
        { key: '   ', value: 'skip-me', enabled: true },
      ],
    });

    const result = parser.parse(postmanEnvJson);

    expect(result.variables).toEqual([
      { key: 'port', value: '8080', enabled: true },
      { key: 'debug', value: 'true', enabled: true },
      { key: 'emptyVal', value: '', enabled: true },
      { key: 'missingVal', value: '', enabled: true },
    ]);
  });

  it('should throw error on invalid JSON string', () => {
    expect(() => parser.parse('{ invalid json')).toThrow('Invalid Postman environment JSON');
  });

  it('should throw error when structure does not match Postman environment schema', () => {
    expect(() => parser.parse(JSON.stringify({ name: '', values: [] }))).toThrow(
      'Invalid Postman environment structure',
    );
    expect(() => parser.parse(JSON.stringify({ name: 'No Values' }))).toThrow(
      'Invalid Postman environment structure',
    );
  });
});
