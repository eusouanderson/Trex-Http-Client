import { describe, expect, it } from 'vitest';
import type { PostmanEvent } from '../interfaces';
import { PostmanEventMapperService } from '../postman-event-mapper.service';

describe('PostmanEventMapperService', () => {
  const mapper = new PostmanEventMapperService();

  it('should return undefined when events are missing or empty', () => {
    expect(mapper.extractTestScript(undefined)).toBeUndefined();
    expect(mapper.extractTestScript(null)).toBeUndefined();
    expect(mapper.extractTestScript([])).toBeUndefined();
  });

  it('should ignore prerequest, disabled, and empty test events', () => {
    const events: PostmanEvent[] = [
      {
        listen: 'prerequest',
        script: {
          type: 'text/javascript',
          exec: ["pm.environment.set('ticket', String(Date.now()));"],
        },
      },
      {
        listen: 'test',
        disabled: true,
        script: {
          exec: ["pm.test('Disabled', () => pm.response.to.have.status(200));"],
        },
      },
      {
        listen: 'test',
        script: {
          exec: ['   ', ''],
        },
      },
      {
        listen: 'test',
        script: {},
      },
      {
        listen: 'test',
        script: {
          exec: 123 as unknown as string,
        },
      },
      {
        listen: 'test',
      },
      {},
    ];

    expect(mapper.extractTestScript(events)).toBeUndefined();
  });

  it('should extract test script from array exec and string exec', () => {
    expect(
      mapper.extractTestScript([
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
      ]),
    ).toBe(
      [
        "pm.test('HTTP 200', () => pm.response.to.have.status(200));",
        "pm.environment.set('token', pm.response.json().access_token);",
      ].join('\n'),
    );

    expect(
      mapper.extractTestScript([
        {
          listen: 'TEST',
          script: {
            exec: "pm.test('Corpo JSON', () => pm.response.json());",
          },
        },
      ]),
    ).toBe("pm.test('Corpo JSON', () => pm.response.json());");
  });

  it('should combine multiple test events and ignore blank string exec or non-string lines', () => {
    const rawEvents = [
      {
        listen: 'test',
        script: {
          exec: '   ',
        },
      },
      {
        listen: 'test',
        script: {
          exec: ["pm.test('First', () => pm.response.to.have.status(200));", 123 as unknown as string],
        },
      },
      {
        listen: 'test',
        script: {
          exec: ["pm.test('Second', () => pm.expect([200, 201]).to.include(pm.response.code));"],
        },
      },
    ] satisfies PostmanEvent[];

    expect(mapper.extractTestScript(rawEvents)).toBe(
      [
        "pm.test('First', () => pm.response.to.have.status(200));",
        "pm.test('Second', () => pm.expect([200, 201]).to.include(pm.response.code));",
      ].join('\n'),
    );
  });

  it('should combine inherited and item test scripts in order', () => {
    expect(mapper.combineTestScripts(undefined, undefined)).toBeUndefined();
    expect(mapper.combineTestScripts('   ', '')).toBeUndefined();
    expect(
      mapper.combineTestScripts(
        "pm.test('Global', () => pm.response.to.have.status(200));",
        undefined,
        "pm.test('Endpoint', () => pm.response.json());",
      ),
    ).toBe(
      [
        "pm.test('Global', () => pm.response.to.have.status(200));",
        "pm.test('Endpoint', () => pm.response.json());",
      ].join('\n'),
    );
  });
});
