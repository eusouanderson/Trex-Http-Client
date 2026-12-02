import { RequestBuilder } from '../../core/http/request-builder';
import type {
  CurlGenerationOptions,
  CurlGenerationResult,
  ICurlGeneratorService,
  PreparationContext,
  RequestTab,
} from './interfaces';
import type { RequestPreparationService } from './request-preparation.service';

const quoteShell = (value: string): string => {
  return `'${value.replace(/'/g, "'\\''")}'`;
};

const hasHeaderIgnoreCase = (headers: Record<string, string>, targetKey: string): boolean => {
  const lowerTarget = targetKey.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lowerTarget);
};

class CurlGeneratorService implements ICurlGeneratorService {
  constructor(
    private readonly requestPreparation: RequestPreparationService,
    private readonly requestBuilder: RequestBuilder = new RequestBuilder(),
  ) {}

  public readonly generate = async (
    tab: RequestTab,
    context?: PreparationContext,
    options?: CurlGenerationOptions,
  ): Promise<CurlGenerationResult> => {
    const prepared = await this.requestPreparation.prepare(tab, context);
    const shouldMask = options?.maskSecrets === true;
    const baseUrl = shouldMask ? prepared.maskedUrl : prepared.url;
    const rawHeaders = shouldMask ? { ...prepared.maskedHeaders } : { ...prepared.headers };
    const rawParams = shouldMask ? prepared.maskedParams : prepared.params;

    const resolvedUrl = this.requestBuilder.buildUrl(baseUrl, undefined, rawParams);
    const body = prepared.body;
    const hasBody = tab.bodyType !== 'none' && body.trim().length > 0;

    if (hasBody && !hasHeaderIgnoreCase(rawHeaders, 'Content-Type')) {
      rawHeaders['Content-Type'] = tab.bodyType === 'json' ? 'application/json' : 'text/plain';
    }

    const segments: string[] = [`curl -X ${tab.method} ${quoteShell(resolvedUrl)}`];

    for (const [key, value] of Object.entries(rawHeaders)) {
      segments.push(`-H ${quoteShell(`${key}: ${value}`)}`);
    }

    if (hasBody) {
      segments.push(`--data-raw ${quoteShell(body)}`);
    }

    const separator = options?.multiline === false ? ' ' : ' \\\n  ';

    return {
      command: segments.join(separator),
      resolvedUrl,
      hasSecrets: prepared.secrets.length > 0,
    };
  };
}

export { CurlGeneratorService };
