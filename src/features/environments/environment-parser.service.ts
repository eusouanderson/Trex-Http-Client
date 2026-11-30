import type {
  GenericEnvironmentProbe,
  IEnvironmentParserService,
  ParsedEnvironmentResult,
} from './interfaces';
import { PostmanEnvironmentParserService } from './postman-environment-parser.service';
import { TrexEnvironmentParserService } from './trex-environment-parser.service';

class EnvironmentParserService implements IEnvironmentParserService {
  constructor(
    private readonly postmanParser = new PostmanEnvironmentParserService(),
    private readonly trexParser = new TrexEnvironmentParserService(),
  ) {}

  public readonly parse = (jsonString: string): ParsedEnvironmentResult => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(jsonString) as unknown;
    } catch {
      throw new Error('Invalid JSON format');
    }

    if (raw === null || typeof raw !== 'object') {
      throw new Error('Unsupported environment format');
    }

    const probe = raw as GenericEnvironmentProbe;

    const isPostmanScope =
      typeof probe._postman_variable_scope === 'string' &&
      probe._postman_variable_scope.toLowerCase() === 'environment';
    const isPostmanShape = typeof probe.name === 'string' && Array.isArray(probe.values);

    if (isPostmanScope || isPostmanShape) {
      return this.postmanParser.parse(jsonString);
    }

    const isTrexSchema =
      typeof probe.schema === 'string' && probe.schema.toLowerCase().includes('trex');
    const isTrexShape = typeof probe.name === 'string' && Array.isArray(probe.variables);

    if (isTrexSchema || isTrexShape) {
      return this.trexParser.parse(jsonString);
    }

    throw new Error('Unsupported environment format');
  };
}

export { EnvironmentParserService };
