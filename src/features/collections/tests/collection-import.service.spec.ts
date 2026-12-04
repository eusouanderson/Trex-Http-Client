import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Environment } from '../../environments/interfaces';
import { EnvironmentService } from '../../environments/environment.service';
import type { IEnvironmentRepository } from '../../environments/interfaces';
import { CollectionService } from '../collection.service';
import { CollectionImportService } from '../collection-import.service';

const createFileWithRelativePath = (
  content: string,
  name: string,
  relativePath?: string,
): File => {
  const file = new File([content], name, { type: 'application/json' });
  if (relativePath !== undefined) {
    Object.defineProperty(file, 'webkitRelativePath', {
      value: relativePath,
      configurable: true,
    });
  }
  return file;
};

describe('CollectionImportService', () => {
  let collectionService: CollectionService;
  let environmentService: EnvironmentService;
  let importService: CollectionImportService;

  beforeEach(() => {
    const envs: Environment[] = [];
    const envRepo: IEnvironmentRepository = {
      getAll: () => envs,
      getById: (id: string) => envs.find((e) => e.id === id) ?? null,
      save: (env: Environment) => {
        const idx = envs.findIndex((item) => item.id === env.id);
        if (idx >= 0) {
          envs[idx] = env;
        } else {
          envs.push(env);
        }
      },
      delete: (id: string) => {
        const idx = envs.findIndex((item) => item.id === id);
        if (idx >= 0) {
          envs.splice(idx, 1);
        }
      },
    };

    collectionService = new CollectionService([]);
    environmentService = new EnvironmentService(envRepo);
    importService = new CollectionImportService({
      importCollection: (json) => collectionService.importCollection(json),
      createEnvironment: (name) => environmentService.createEnvironment(name),
      updateEnvironment: (env) => {
        environmentService.updateEnvironment(env);
      },
      importEnvironment: (json) => environmentService.importEnvironment(json),
    });
  });

  it('should filter only eligible JSON files in folder mode while keeping all files in file mode', () => {
    const validCol = createFileWithRelativePath('{}', 'api.collection.json', 'project/api.collection.json');
    const nestedEnv = createFileWithRelativePath('{}', 'local.environment.json', 'project/envs/local.environment.json');
    const readme = createFileWithRelativePath('# docs', 'README.md', 'project/README.md');
    const gitConfig = createFileWithRelativePath('{}', 'config.json', 'project/.git/config.json');
    const nodeMod = createFileWithRelativePath('{}', 'pkg.json', 'project/node_modules/pkg/pkg.json');
    const standalone = createFileWithRelativePath('{}', 'flat.json');

    expect(importService.filterFiles([validCol, readme], 'file')).toEqual([validCol, readme]);

    const filteredFolder = importService.filterFiles(
      [validCol, nestedEnv, readme, gitConfig, nodeMod, standalone],
      'folder',
    );
    expect(filteredFolder).toEqual([standalone, validCol, nestedEnv]);
  });

  it('should return empty summary when files list is null or empty', async () => {
    await expect(importService.importFiles(null, 'folder')).resolves.toEqual({
      importedCollectionsCount: 0,
      importedEnvironmentsCount: 0,
      importedCollectionIds: [],
      importedEnvironmentIds: [],
      skippedCount: 0,
      failedFileNames: [],
    });

    await expect(importService.importFiles([], 'file')).resolves.toEqual({
      importedCollectionsCount: 0,
      importedEnvironmentsCount: 0,
      importedCollectionIds: [],
      importedEnvironmentIds: [],
      skippedCount: 0,
      failedFileNames: [],
    });
  });

  it('should scan folder files and import both collection and environment while skipping non-matching files', async () => {
    const postmanCol = JSON.stringify({
      info: { name: 'Gateway Zendesk' },
      item: [
        {
          name: 'Auth - Token',
          request: { method: 'POST', url: '{{baseUrl}}/token' },
          event: [
            {
              listen: 'test',
              script: {
                exec: ["pm.test('HTTP 200', () => pm.response.to.have.status(200));"],
              },
            },
          ],
        },
      ],
    });
    const postmanEnv = JSON.stringify({
      name: 'Gateway Zendesk (local)',
      values: [{ key: 'baseUrl', value: 'https://gateway.local', enabled: true }],
      _postman_variable_scope: 'environment',
    });

    const files = [
      createFileWithRelativePath('# README', 'README.md', 'zendesk/README.md'),
      createFileWithRelativePath('{"unrelated":true}', 'package.json', 'zendesk/package.json'),
      createFileWithRelativePath(postmanCol, 'gateway.collection.json', 'zendesk/gateway.collection.json'),
      createFileWithRelativePath(postmanEnv, 'gateway.environment.json', 'zendesk/envs/gateway.environment.json'),
    ];

    const summary = await importService.importFiles(files, 'folder');

    expect(summary.importedCollectionsCount).toBe(1);
    expect(summary.importedEnvironmentsCount).toBe(1);
    expect(summary.importedCollectionIds).toHaveLength(1);
    expect(summary.importedEnvironmentIds).toHaveLength(1);
    expect(summary.skippedCount).toBe(1);
    expect(summary.failedFileNames).toEqual(['package.json']);

    const collections = collectionService.getCollections();
    expect(collections.some((c) => c.name === 'Gateway Zendesk')).toBe(true);
    expect(collections[0]?.items[0]?.testScript).toContain("pm.test('HTTP 200'");

    const envs = environmentService.getEnvironments();
    expect(envs.some((e) => e.name === 'Gateway Zendesk (local)')).toBe(true);
  });

  it('should create environment from collection inline variables when present', async () => {
    const colWithVars = JSON.stringify({
      info: { name: 'Collection With Vars' },
      item: [],
      variable: [{ key: 'token', value: 'abc', disabled: false }],
    });

    const file = createFileWithRelativePath(colWithVars, 'col.json');
    const summary = await importService.importFiles([file], 'file');

    expect(summary.importedCollectionsCount).toBe(1);
    expect(summary.importedEnvironmentsCount).toBe(0);
    expect(environmentService.getEnvironments().some((e) => e.name === 'Collection With Vars')).toBe(true);
  });

  it('should handle FileReader errors and non-string results safely', async () => {
    const originalFileReader = globalThis.FileReader;

    class MockReader {
      public result: string | ArrayBuffer | null = null;
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;

      public readAsText = (file: File): void => {
        if (file.name === 'error.json') {
          this.onerror?.();
          return;
        }
        this.result = new ArrayBuffer(4);
        this.onload?.();
      };
    }

    vi.stubGlobal('FileReader', MockReader);

    const errFile = createFileWithRelativePath('{}', 'error.json');
    const bufferFile = createFileWithRelativePath('{}', 'buffer.json');

    const summary = await importService.importFiles([errFile, bufferFile], 'file');
    expect(summary.importedCollectionsCount).toBe(0);
    expect(summary.importedEnvironmentsCount).toBe(0);
    expect(summary.skippedCount).toBe(2);
    expect(summary.failedFileNames).toEqual(['error.json', 'buffer.json']);

    vi.stubGlobal('FileReader', originalFileReader);
  });
});
