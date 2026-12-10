import { describe, it, expect } from 'vitest';
import { PostmanParserService } from '../postman-parser.service';

describe('PostmanParserService', () => {
  it('should parse a simple flat Postman collection', () => {
    const postmanJson = {
      info: {
        name: 'Simple Collection',
      },
      item: [
        {
          name: 'My Request',
          request: {
            method: 'GET',
            url: { raw: 'https://api.example.com/data' },
          },
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.name).toBe('Simple Collection');
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toEqual({
      name: 'My Request',
      type: 'request',
      method: 'GET',
      url: 'https://api.example.com/data',
      headers: {},
      params: {},
      body: '',
    });
  });

  it('should flatten nested folders into request names', () => {
    const postmanJson = {
      info: { name: 'Nested Collection' },
      item: [
        {
          name: 'Folder 1',
          item: [
            {
              name: 'Subfolder A',
              item: [
                {
                  name: 'Nested Request',
                  request: {
                    method: 'POST',
                    url: { raw: 'https://api.example.com/nested' },
                  },
                },
              ],
            },
            {
              name: 'Another Request',
              request: {
                method: 'DELETE',
                url: { raw: 'https://api.example.com/delete' },
              },
            },
            {
              request: {
                method: 'GET',
                url: { raw: 'https://api.example.com/unnamed' },
              },
            },
          ],
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.name).toBe('Nested Collection');
    expect(result.items).toHaveLength(3);
    expect(result.items[0]?.name).toBe('Folder 1 / Subfolder A / Nested Request');
    expect(result.items[1]?.name).toBe('Folder 1 / Another Request');
    expect(result.items[2]?.name).toBe('Folder 1 / Unnamed');
  });

  it('should extract headers and body', () => {
    const postmanJson = {
      info: { name: 'Headers Collection' },
      item: [
        {
          name: 'Complex Request',
          request: {
            method: 'PUT',
            url: { raw: 'https://api.example.com/complex?foo=bar' },
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer token', disabled: true },
              { key: 'No-Value-Header' },
            ],
            body: {
              mode: 'raw',
              raw: '{"key":"value"}',
            },
          },
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.items[0]?.headers).toEqual({ 'Content-Type': 'application/json', 'No-Value-Header': '' });
    expect(result.items[0]?.body).toBe('{"key":"value"}');
  });
  
  it('should throw an error for invalid JSON', () => {
    const parser = new PostmanParserService();
    expect(() => parser.parse('invalid json')).toThrow('Invalid Postman JSON');
  });
  
  it('should throw an error for invalid Postman format', () => {
    const parser = new PostmanParserService();
    expect(() => parser.parse('{"foo": "bar"}')).toThrow('Invalid Postman structure');
  });

  it('should extract query parameters and replace path variables', () => {
    const postmanJson = {
      info: { name: 'Params Collection' },
      item: [
        {
          name: 'Params Request',
          request: {
            method: 'GET',
            url: {
              raw: 'https://api.example.com/users/:id',
              query: [
                { key: 'page', value: '1' },
                { key: 'sort', value: 'desc', disabled: true },
                { key: '', value: 'empty' },
                { key: 'novalue' },
              ],
              variable: [
                { key: 'id', value: '123' },
                { key: '', value: 'empty' },
                { key: 'missingval' }
              ]
            },
          },
        },
        {
          name: 'String URL Request',
          request: {
            url: 'https://api.example.com/simple',
          },
        }
      ],
      variable: [
        { key: 'baseUrl', value: 'http://api' },
        { key: 'missing' }
      ]
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.items[0]?.url).toBe('https://api.example.com/users/123');
    expect(result.items[0]?.params).toEqual({ page: '1', novalue: '' });
    expect(result.items[1]?.url).toBe('https://api.example.com/simple');
    expect(result.items[1]?.method).toBe('GET');
    expect(result.variables[1]?.value).toBe('');
  });

  it('should handle urlencoded body and missing raw body', () => {
    const postmanJson = {
      info: { name: 'Body Collection' },
      item: [
        {
          name: 'UrlEncoded Request',
          request: {
            method: 'POST',
            url: { raw: 'https://api.example.com/form' },
            body: {
              mode: 'urlencoded',
              urlencoded: [
                { key: 'field1', value: 'value1' },
                { key: 'field2', value: 'value2', disabled: true },
                { key: 'novalue' },
              ]
            },
          },
        },
        {
          name: 'Raw Missing Request',
          request: {
            method: 'POST',
            url: { raw: 'https://api.example.com/raw' },
            body: {
              mode: 'raw',
            },
          },
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.items[0]?.body).toBe(JSON.stringify({ field1: 'value1', novalue: '' }, null, 2));
    expect(result.items[1]?.body).toBe('');
  });

  it('should extract collection, folder, request, and noauth configurations', () => {
    const postmanJson = {
      info: { name: 'Auth Collection' },
      auth: {
        type: 'bearer',
        bearer: [{ key: 'token', value: '{{col_token}}' }],
      },
      item: [
        {
          name: 'Inherits Collection Auth',
          request: {
            method: 'GET',
            url: 'https://api.example.com/inherit',
          },
        },
        {
          name: 'Public NoAuth',
          request: {
            method: 'GET',
            url: 'https://api.example.com/public',
            auth: { type: 'noauth' },
          },
        },
        {
          name: 'Scoped Folder',
          auth: {
            type: 'apikey',
            apikey: [
              { key: 'key', value: 'X-Folder-Key' },
              { key: 'value', value: 'folder-secret' },
            ],
          },
          item: [
            {
              name: 'Child Inheriting Folder',
              request: {
                method: 'POST',
                url: 'https://api.example.com/folder-child',
              },
            },
          ],
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.auth).toEqual({
      type: 'bearer',
      token: '{{col_token}}',
      prefix: 'Bearer',
      enabled: true,
    });
    expect(result.items[0]?.auth).toBeUndefined();
    expect(result.items[1]?.auth).toEqual({ type: 'none' });
    expect(result.items[2]?.auth).toEqual({
      type: 'apiKey',
      key: 'X-Folder-Key',
      value: 'folder-secret',
      addTo: 'header',
      enabled: true,
    });
  });

  it('should extract event test scripts for each endpoint while ignoring prerequest and empty scripts', () => {
    const postmanJson = {
      info: {
        name: 'DMCS-3276 Gateway Zendesk (local)',
      },
      event: [
        {
          listen: 'prerequest',
          script: {
            type: 'text/javascript',
            exec: ["if (!pm.environment.get('ticket')) { pm.environment.set('ticket', String(Date.now())); }"],
          },
        },
      ],
      item: [
        {
          name: 'Auth - Token',
          request: {
            method: 'POST',
            url: 'https://gateway.local/auth/token',
          },
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  "pm.test('HTTP 200', () => pm.response.to.have.status(200));",
                  "pm.environment.set('token', pm.response.json().access_token);",
                ],
              },
            },
          ],
        },
        {
          name: 'No Script Endpoint',
          request: {
            method: 'GET',
            url: 'https://gateway.local/health',
          },
        },
        {
          name: 'Tickets',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: ["pm.test('Corpo JSON', () => pm.response.json());"],
              },
            },
          ],
          item: [
            {
              name: 'Create Ticket',
              request: {
                method: 'POST',
                url: 'https://gateway.local/tickets',
              },
              event: [
                {
                  listen: 'prerequest',
                  script: {
                    exec: ["pm.environment.set('local', '1');"],
                  },
                },
                {
                  listen: 'test',
                  script: {
                    type: 'text/javascript',
                    exec: ["pm.test('HTTP 200|201', () => pm.expect([200, 201]).to.include(pm.response.code));"],
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.items[0]?.testScript).toBe(
      [
        "pm.test('HTTP 200', () => pm.response.to.have.status(200));",
        "pm.environment.set('token', pm.response.json().access_token);",
      ].join('\n'),
    );
    expect(result.items[1]?.testScript).toBeUndefined();
    expect(result.items[2]?.testScript).toBe(
      [
        "pm.test('Corpo JSON', () => pm.response.json());",
        "pm.test('HTTP 200|201', () => pm.expect([200, 201]).to.include(pm.response.code));",
      ].join('\n'),
    );
  });

  it('should inherit collection-level test scripts when defined alongside endpoint test scripts', () => {
    const postmanJson = {
      info: {
        name: 'Collection Tests',
      },
      event: [
        {
          listen: 'test',
          script: {
            exec: ["pm.test('Status below 500', () => pm.expect(pm.response.code).to.be.lessThan(500));"],
          },
        },
      ],
      item: [
        {
          name: 'Ping',
          request: {
            method: 'GET',
            url: 'https://api.example.com/ping',
          },
        },
      ],
    };

    const parser = new PostmanParserService();
    const result = parser.parse(JSON.stringify(postmanJson));

    expect(result.items[0]?.testScript).toBe(
      "pm.test('Status below 500', () => pm.expect(pm.response.code).to.be.lessThan(500));",
    );
  });
});
