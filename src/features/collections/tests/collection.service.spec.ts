import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { Collection } from '../interfaces';
import { CollectionRunnerService } from '../collection-runner.service';
import { CollectionService } from '../collection.service';

describe('CollectionService', () => {
  let service: CollectionService;

  beforeEach(() => {
    service = new CollectionService();
  });

  it('should initialize with default collection and allow creating new ones', () => {
    const collections = service.getCollections();
    expect(collections.length).toBeGreaterThanOrEqual(1);

    const created = service.createCollection('API do Parque Cretáceo', 'Endpoints do laboratório');
    expect(created.id).toBeDefined();
    expect(created.name).toBe('API do Parque Cretáceo');
    expect(created.description).toBe('Endpoints do laboratório');
    expect(created.items).toEqual([]);

    const updatedList = service.getCollections();
    expect(updatedList.some((c) => c.id === created.id)).toBe(true);
  });

  it('should delete collection by id', () => {
    const created = service.createCollection('Coleção Temporária');
    expect(service.getCollections().some((c) => c.id === created.id)).toBe(true);

    service.deleteCollection(created.id);
    expect(service.getCollections().some((c) => c.id === created.id)).toBe(false);
  });

  it('should update collection details such as name and description', () => {
    const col = service.createCollection('Coleção Original');
    const updated = service.updateCollection(col.id, {
      name: 'Coleção Renomeada',
      description: 'Nova Descrição',
    });

    expect(updated.name).toBe('Coleção Renomeada');
    expect(updated.description).toBe('Nova Descrição');

    const foundCol = service.getCollections().find((c) => c.id === col.id);
    expect(foundCol?.name).toBe('Coleção Renomeada');
  });

  it('should add requests and folders to a collection', () => {
    const col = service.createCollection('Coleção Teste');

    const folder = service.addItem(col.id, {
      name: 'Fósseis',
      type: 'folder',
    });
    expect(folder.id).toBeDefined();
    expect(folder.name).toBe('Fósseis');
    expect(folder.type).toBe('folder');

    const requestItem = service.addItem(col.id, {
      name: 'Obter T-Rex',
      type: 'request',
      method: 'GET',
      url: 'https://api.dino.dev/trex',
      parentId: folder.id,
    });
    expect(requestItem.method).toBe('GET');
    expect(requestItem.parentId).toBe(folder.id);

    const foundCol = service.getCollections().find((c) => c.id === col.id);
    expect(foundCol?.items.length).toBe(2);
  });

  it('should update and delete items within a collection', () => {
    const col = service.createCollection('Coleção Edição');
    const item = service.addItem(col.id, {
      name: 'Request Inicial',
      type: 'request',
      method: 'GET',
      url: 'https://api.dino.dev/init',
    });

    const updated = service.updateItem(col.id, item.id, {
      name: 'Request Atualizada',
      method: 'POST',
      body: '{"status":"ativo"}',
    });
    expect(updated.name).toBe('Request Atualizada');
    expect(updated.method).toBe('POST');
    expect(updated.body).toBe('{"status":"ativo"}');

    service.deleteItem(col.id, item.id);
    const foundCol = service.getCollections().find((c) => c.id === col.id);
    expect(foundCol?.items.some((i) => i.id === item.id)).toBe(false);
  });

  it('should reorder items in collection', () => {
    const col = service.createCollection('Coleção Reordenação');
    const itemA = service.addItem(col.id, { name: 'Item A', type: 'request' });
    const itemB = service.addItem(col.id, { name: 'Item B', type: 'request' });

    service.reorderItems(col.id, [itemB, itemA]);

    const foundCol = service.getCollections().find((c) => c.id === col.id);
    expect(foundCol?.items[0]?.id).toBe(itemB.id);
    expect(foundCol?.items[1]?.id).toBe(itemA.id);
  });

  it('should update item by id directly across all collections', () => {
    const col = service.createCollection('Coleção Direta');
    const item = service.addItem(col.id, {
      name: 'Req Original',
      type: 'request',
      method: 'GET',
    });

    const updated = service.updateItemById(item.id, {
      method: 'POST',
      status: 201,
    });

    expect(updated).not.toBeNull();
    expect(updated?.method).toBe('POST');
    expect(updated?.status).toBe(201);
  });

  it('should delegate getCollections to repository when provided', () => {
    let saved = false;
    let deleted = false;
    let reordered = false;
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => [{ id: 'col-mock', name: 'Mock Col', items: [] }],
      getById: () => null,
      save: () => {
        saved = true;
      },
      delete: () => {
        deleted = true;
      },
      reorder: () => {
        reordered = true;
      },
    };
    const serviceWithRepo = new CollectionService(undefined, mockRepo);
    expect(serviceWithRepo.getCollections()).toHaveLength(1);
    expect(serviceWithRepo.getCollections()[0]?.id).toBe('col-mock');
    expect(saved).toBe(false);
    expect(deleted).toBe(false);
    expect(reordered).toBe(false);
  });

  it('should reorder collections and sync with repository', () => {
    let savedCol: unknown = null;
    let deletedId: string | null = null;
    let reorderedList: unknown[] = [];
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => [
        { id: 'col-1', name: 'Col 1', items: [] },
        { id: 'col-2', name: 'Col 2', items: [] },
      ],
      getById: () => null,
      save: (c: unknown) => {
        savedCol = c;
      },
      delete: (id: string) => {
        deletedId = id;
      },
      reorder: (cols: unknown[]) => {
        reorderedList = cols;
      },
    };

    const s = new CollectionService(undefined, mockRepo);
    const [c1, c2] = s.getCollections();
    expect(c1).toBeDefined();
    expect(c2).toBeDefined();
    if (!c1 || !c2) return;

    s.reorderCollections([c2, c1]);
    expect(reorderedList).toEqual([c2, c1]);
    expect(savedCol).toBeNull();
    expect(deletedId).toBeNull();
  });

  it('should duplicate collection and persist via repository', () => {
    const tracker: { saved: Collection | null } = { saved: null };
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => [{ id: 'col-1', name: 'Original', items: [] }],
      getById: () => null,
      save: (c: Collection) => {
        tracker.saved = c;
      },
      delete: () => undefined,
      reorder: () => undefined,
    };

    const s = new CollectionService(undefined, mockRepo);
    const duplicated = s.duplicateCollection('col-1');
    expect(duplicated.name).toBe('Original (Cópia)');
    expect(tracker.saved?.name).toBe('Original (Cópia)');
  });

  it('should clear collection statuses and sync via repository', () => {
    const tracker: { saved: Collection | null } = { saved: null };
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => [
        {
          id: 'col-1',
          name: 'Col 1',
          items: [{ id: 'req-1', name: 'Req', type: 'request' as const, status: 200 }],
        },
      ],
      getById: () => null,
      save: (c: Collection) => {
        tracker.saved = c;
      },
      delete: () => undefined,
      reorder: () => undefined,
    };

    const s = new CollectionService(undefined, mockRepo);
    s.clearCollectionStatuses('col-1');
    const firstItem = tracker.saved?.items.find((i) => i.id === 'req-1');
    expect(firstItem?.status).toBeUndefined();
  });

  it('should export collection as JSON', () => {
    const s = new CollectionService();
    const col = s.createCollection('Exportable');
    const json = s.exportCollection(col.id);
    expect(json).toContain('Exportable');
  });

  it('should import collection from Trex JSON and sync with repository', () => {
    const tracker: { saved: Collection | null } = { saved: null };
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => [],
      getById: () => null,
      save: (c: Collection) => {
        tracker.saved = c;
      },
      delete: () => undefined,
      reorder: () => undefined,
    };

    const s = new CollectionService([], mockRepo);
    const trexJson = JSON.stringify({
      name: 'Coleção Importada Trex',
      description: 'Desc',
      items: [
        {
          name: 'Item 1',
          type: 'request',
          method: 'GET',
          url: 'https://api.dev',
        },
      ],
    });

    const result = s.importCollection(trexJson);
    expect(result.collection.name).toBe('Coleção Importada Trex');
    expect(result.collection.items).toHaveLength(1);
    expect(result.variables).toEqual([]);
    expect(tracker.saved?.name).toBe('Coleção Importada Trex');
  });

  it('should import collection from Postman JSON with variables', () => {
    const s = new CollectionService([]);
    const postmanJson = JSON.stringify({
      info: { name: 'Postman Import' },
      item: [
        {
          name: 'Postman Req',
          request: {
            method: 'POST',
            url: { raw: 'https://postman.dev' },
          },
        },
      ],
      variable: [
        { key: 'host', value: 'postman.dev' },
      ],
    });

    const result = s.importCollection(postmanJson);
    expect(result.collection.name).toBe('Postman Import');
    expect(result.collection.items).toHaveLength(1);
    expect(result.variables).toEqual([
      { key: 'host', value: 'postman.dev', enabled: true },
    ]);
  });

  it('should apply inherit auth to all requests in collection and persist to repository', () => {
    const savedCollections: Collection[] = [];
    const mockRepo = {
      load: () => Promise.resolve(),
      getAll: () => savedCollections,
      getById: (id: string) => savedCollections.find((c) => c.id === id) ?? null,
      save: (c: Collection) => {
        const idx = savedCollections.findIndex((item) => item.id === c.id);
        if (idx >= 0) {
          savedCollections[idx] = c;
        } else {
          savedCollections.push(c);
        }
      },
      delete: () => undefined,
      reorder: () => undefined,
    };

    const s = new CollectionService([], mockRepo);
    const col = s.createCollection('Shared Auth');
    s.addItem(col.id, { name: 'Req A', type: 'request', auth: { type: 'none' } });
    s.addItem(col.id, { name: 'Req B', type: 'request' });

    const updated = s.applyInheritAuthToItems(col.id);
    expect(updated.items.every((item) => item.auth?.type === 'inherit')).toBe(true);
    expect(savedCollections[0]?.items.every((item) => item.auth?.type === 'inherit')).toBe(true);
  });

  it('should persist and run Postman endpoint test scripts imported via CollectionService', async () => {
    const postmanJson = JSON.stringify({
      info: { name: 'Gateway Zendesk' },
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
          name: 'Create Ticket',
          request: {
            method: 'POST',
            url: 'https://gateway.local/tickets',
          },
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  "pm.test('HTTP 200|201', () => pm.expect([200, 201]).to.include(pm.response.code));",
                  "pm.test('Corpo JSON', () => pm.response.json());",
                ],
              },
            },
          ],
        },
      ],
    });

    const imported = service.importCollection(postmanJson);
    expect(imported.collection.items[0]?.testScript).toContain("pm.test('HTTP 200'");
    expect(imported.collection.items[1]?.testScript).toContain("pm.test('HTTP 200|201'");

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok-abc' }), {
          status: 200,
          statusText: 'OK',
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 99 }), {
          status: 201,
          statusText: 'Created',
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const { useEnvironments } = await import('../../environments');
    const { createEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Postman Import Env');
    setActiveEnvironment(env.id);

    const runner = new CollectionRunnerService(mockFetch);
    const report = await runner.run(imported.collection);

    expect(report.total).toBe(2);
    expect(report.passed).toBe(2);
    expect(report.failed).toBe(0);
    expect(report.items[0]?.tests).toEqual([{ name: 'HTTP 200', passed: true }]);
    expect(report.items[1]?.tests).toEqual([
      { name: 'HTTP 200|201', passed: true },
      { name: 'Corpo JSON', passed: true },
    ]);
    const updatedEnv = useEnvironments().activeEnvironment.value;
    expect(updatedEnv?.variables.find((v) => v.key === 'token')?.value).toBe('tok-abc');
  });
});
