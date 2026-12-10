import { readFileSync } from 'node:fs';
import type {
  ICurlFileParser,
  ParsedCurlRequest,
  RequestHeaderInput,
  SupportedHttpMethod,
} from '../interfaces';

const SUPPORTED_METHODS: ReadonlySet<string> = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
]);

class CurlFileParserService implements ICurlFileParser {
  private readonly normalizeMethod = (rawMethod: string | undefined): SupportedHttpMethod => {
    const candidate = (rawMethod ?? 'GET').toUpperCase();
    if (SUPPORTED_METHODS.has(candidate)) {
      return candidate as SupportedHttpMethod;
    }
    return 'GET';
  };

  private readonly extractUrl = (normalizedBlock: string): string => {
    const quotedMatch = /'(https?:\/\/[^']+)'/.exec(normalizedBlock);
    if (quotedMatch?.[1] !== undefined) {
      return quotedMatch[1];
    }
    const unquotedMatch = /\s(https?:\/\/\S+)/.exec(normalizedBlock);
    return unquotedMatch?.[1] ?? '';
  };

  private readonly extractHeaders = (normalizedBlock: string): RequestHeaderInput[] => {
    const headers: RequestHeaderInput[] = [];
    for (const match of normalizedBlock.matchAll(/-H\s+'([^:]+):\s*([^']*)'/g)) {
      const key = match[1]?.trim() ?? '';
      const value = match[2]?.trim() ?? '';
      if (key.length > 0) {
        headers.push({ key, value, enabled: true });
      }
    }
    return headers;
  };

  private readonly buildName = (method: SupportedHttpMethod, url: string): string => {
    try {
      const parsed = new URL(url);
      return `${method} ${parsed.pathname}`;
    } catch {
      return `${method} ${url}`;
    }
  };

  public parseContent = (rawContent: string): ParsedCurlRequest[] => {
    const blocks = rawContent
      .split(/(?=^\s*curl\s)/m)
      .map((block) => block.trim())
      .filter((block) => block.startsWith('curl'));

    return blocks.map((block, index) => {
      const normalized = block.replace(/\\\r?\n/g, ' ');
      const methodMatch = /-X\s+'?([A-Z]+)'?/i.exec(normalized);
      const method = this.normalizeMethod(methodMatch?.[1]);
      const url = this.extractUrl(normalized);
      const headers = this.extractHeaders(normalized);
      const dataMatch = /-d\s+'([^']*)'/.exec(normalized);

      return {
        index: index + 1,
        name: this.buildName(method, url),
        method,
        url,
        headers,
        ...(dataMatch !== null ? { body: dataMatch[1] ?? '' } : {}),
      };
    });
  };

  public parseFile = (filePath: string): ParsedCurlRequest[] => {
    const rawContent = readFileSync(filePath, 'utf-8');
    return this.parseContent(rawContent);
  };
}

export { CurlFileParserService };
