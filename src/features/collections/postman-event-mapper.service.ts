import type { PostmanEvent, PostmanEventScript } from './interfaces';

class PostmanEventMapperService {
  private readonly extractScriptText = (script?: PostmanEventScript): string | undefined => {
    if (script?.exec === undefined) {
      return undefined;
    }

    if (typeof script.exec === 'string') {
      return script.exec.trim().length > 0 ? script.exec : undefined;
    }

    if (!Array.isArray(script.exec)) {
      return undefined;
    }

    const lines = script.exec.filter((line): line is string => typeof line === 'string');
    const joined = lines.join('\n');
    return joined.trim().length > 0 ? joined : undefined;
  };

  public readonly extractTestScript = (events?: PostmanEvent[] | null): string | undefined => {
    if (!Array.isArray(events) || events.length === 0) {
      return undefined;
    }

    const blocks: string[] = [];
    for (const event of events) {
      if (
        event.disabled === true ||
        typeof event.listen !== 'string' ||
        event.listen.toLowerCase() !== 'test'
      ) {
        continue;
      }

      const scriptText = this.extractScriptText(event.script);
      if (scriptText !== undefined) {
        blocks.push(scriptText);
      }
    }

    return blocks.length > 0 ? blocks.join('\n') : undefined;
  };

  public readonly combineTestScripts = (...scripts: (string | undefined)[]): string | undefined => {
    const validScripts = scripts.filter(
      (script): script is string => typeof script === 'string' && script.trim().length > 0,
    );

    return validScripts.length > 0 ? validScripts.join('\n') : undefined;
  };
}

export { PostmanEventMapperService };
