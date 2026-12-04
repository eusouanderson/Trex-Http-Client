import type {
  CollectionImportBatchResult,
  CollectionImportCallbacks,
  CollectionImportFileEntry,
  CollectionImportMode,
} from './interfaces';

const IGNORED_FOLDER_NAMES = new Set(['node_modules']);

class CollectionImportService {
  constructor(private readonly callbacks: CollectionImportCallbacks) {}

  private readonly getRelativePath = (file: File): string => {
    const rawPath: unknown = Reflect.get(file, 'webkitRelativePath');
    return typeof rawPath === 'string' && rawPath.length > 0 ? rawPath : file.name;
  };

  private readonly isEligibleFolderFile = (file: File): boolean => {
    if (!file.name.toLowerCase().endsWith('.json')) {
      return false;
    }

    const relativePath = this.getRelativePath(file);
    const segments = relativePath.split('/');
    const directorySegments = segments.slice(0, -1);

    for (const segment of directorySegments) {
      if (segment.startsWith('.') || IGNORED_FOLDER_NAMES.has(segment)) {
        return false;
      }
    }

    return true;
  };

  public readonly filterFiles = (files: File[], mode: CollectionImportMode): File[] => {
    if (mode === 'file') {
      return files;
    }

    return files
      .filter((file) => this.isEligibleFolderFile(file))
      .sort((a, b) => this.getRelativePath(a).localeCompare(this.getRelativePath(b)));
  };

  private readonly readFileText = async (file: File): Promise<string> => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (): void => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
          return;
        }
        reject(new Error(`Invalid file content: ${file.name}`));
      };
      reader.onerror = (): void => {
        reject(new Error(`Failed to read file: ${file.name}`));
      };
      reader.readAsText(file);
    });
  };

  public readonly importJson = (
    jsonString: string,
  ): { kind: 'collection' | 'environment'; id: string } => {
    try {
      const { collection, variables } = this.callbacks.importCollection(jsonString);

      if (variables.length > 0) {
        const env = this.callbacks.createEnvironment(collection.name);
        env.variables = variables.map((v) => ({
          id: crypto.randomUUID(),
          key: v.key,
          value: v.value,
          enabled: v.enabled,
        }));
        this.callbacks.updateEnvironment(env);
      }

      return { kind: 'collection', id: collection.id };
    } catch {
      const importedEnv = this.callbacks.importEnvironment(jsonString);
      return { kind: 'environment', id: importedEnv.id };
    }
  };

  public readonly importEntries = (
    entries: CollectionImportFileEntry[],
  ): CollectionImportBatchResult => {
    const importedCollectionIds: string[] = [];
    const importedEnvironmentIds: string[] = [];
    const failedFileNames: string[] = [];

    for (const entry of entries) {
      try {
        const outcome = this.importJson(entry.content);
        if (outcome.kind === 'collection') {
          importedCollectionIds.push(outcome.id);
        } else {
          importedEnvironmentIds.push(outcome.id);
        }
      } catch {
        failedFileNames.push(entry.name);
      }
    }

    return {
      importedCollectionsCount: importedCollectionIds.length,
      importedEnvironmentsCount: importedEnvironmentIds.length,
      importedCollectionIds,
      importedEnvironmentIds,
      skippedCount: failedFileNames.length,
      failedFileNames,
    };
  };

  public readonly importFiles = async (
    files: FileList | File[] | null,
    mode: CollectionImportMode,
  ): Promise<CollectionImportBatchResult> => {
    if (files === null || files.length === 0) {
      return {
        importedCollectionsCount: 0,
        importedEnvironmentsCount: 0,
        importedCollectionIds: [],
        importedEnvironmentIds: [],
        skippedCount: 0,
        failedFileNames: [],
      };
    }

    const eligibleFiles = this.filterFiles(Array.from(files), mode);
    const entries: CollectionImportFileEntry[] = [];
    const readFailedFileNames: string[] = [];

    for (const file of eligibleFiles) {
      try {
        const content = await this.readFileText(file);
        entries.push({
          name: file.name,
          relativePath: this.getRelativePath(file),
          content,
        });
      } catch {
        readFailedFileNames.push(file.name);
      }
    }

    const parsedResult = this.importEntries(entries);
    const allFailedFileNames = [...readFailedFileNames, ...parsedResult.failedFileNames];

    return {
      importedCollectionsCount: parsedResult.importedCollectionsCount,
      importedEnvironmentsCount: parsedResult.importedEnvironmentsCount,
      importedCollectionIds: parsedResult.importedCollectionIds,
      importedEnvironmentIds: parsedResult.importedEnvironmentIds,
      skippedCount: allFailedFileNames.length,
      failedFileNames: allFailedFileNames,
    };
  };
}

export { CollectionImportService };
