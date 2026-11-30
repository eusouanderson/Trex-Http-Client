import type { ParsedEnvironmentResult, ParsedEnvironmentVariable } from './interfaces';
import { postmanEnvironmentSchema } from './environment-import.schemas';

const normalizeValue = (value: string | number | boolean | null | undefined): string => {
  if (value === undefined || value === null) {
    return '';
  }
  return String(value);
};

class PostmanEnvironmentParserService {
  public readonly parse = (jsonString: string): ParsedEnvironmentResult => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(jsonString) as unknown;
    } catch {
      throw new Error('Invalid Postman environment JSON');
    }

    const result = postmanEnvironmentSchema.safeParse(raw);
    if (!result.success) {
      throw new Error('Invalid Postman environment structure');
    }

    const variables: ParsedEnvironmentVariable[] = result.data.values
      .filter((item) => item.key.trim().length > 0)
      .map((item) => ({
        key: item.key,
        value: normalizeValue(item.value),
        enabled: item.enabled !== false,
      }));

    return {
      name: result.data.name,
      variables,
      format: 'postman',
    };
  };
}

export { PostmanEnvironmentParserService };
