import type {
  Environment,
  ParsedEnvironmentResult,
  ParsedEnvironmentVariable,
} from './interfaces';
import { trexEnvironmentSchema } from './environment-import.schemas';

const TREX_ENVIRONMENT_SCHEMA = 'https://trex-http-client.dev/schemas/environment/v1.json';

class TrexEnvironmentParserService {
  public readonly parse = (jsonString: string): ParsedEnvironmentResult => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(jsonString) as unknown;
    } catch {
      throw new Error('Invalid Trex environment JSON');
    }

    const result = trexEnvironmentSchema.safeParse(raw);
    if (!result.success) {
      throw new Error('Invalid Trex environment structure');
    }

    const variables: ParsedEnvironmentVariable[] = result.data.variables
      .filter((item) => item.key.trim().length > 0)
      .map((item) => ({
        key: item.key,
        value: item.value ?? '',
        enabled: item.enabled !== false,
      }));

    return {
      name: result.data.name,
      variables,
      format: 'trex',
    };
  };

  public readonly serialize = (environment: Environment): string => {
    return JSON.stringify(
      {
        schema: TREX_ENVIRONMENT_SCHEMA,
        name: environment.name,
        variables: environment.variables.map((v) => ({
          key: v.key,
          value: v.value,
          enabled: v.enabled,
        })),
      },
      null,
      2,
    );
  };
}

export { TrexEnvironmentParserService, TREX_ENVIRONMENT_SCHEMA };
