import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRequest } from '../../../request';
import { useEnvironments } from '../../../environments/use-environments';
import { useCollectionTree } from '../use-collection-tree';

describe('useCollectionTree', () => {
  beforeEach(() => {
    const tree = useCollectionTree();
    tree.searchQuery.value = '';
    tree.cancelRename();
    tree.cancelRenameCollection();
  });

  it('should toggle collection expansion state', () => {
    const tree = useCollectionTree();
    const colId = 'col-default-trex';

    expect(tree.isExpanded(colId)).toBe(true);
    tree.toggleExpand(colId);
    expect(tree.isExpanded(colId)).toBe(false);
    tree.toggleExpand(colId);
    expect(tree.isExpanded(colId)).toBe(true);
  });

  it('should filter items by search query', () => {
    const tree = useCollectionTree();

    tree.searchQuery.value = 'Criar';
    const filtered = tree.filteredCollections.value;
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.some((c) =>
        c.items.some((i) => i.name.toLowerCase().includes('criar')),
      ),
    ).toBe(true);

    tree.searchQuery.value = 'T-Rex';
    expect(tree.filteredCollections.value.length).toBeGreaterThan(0);

    tree.searchQuery.value = 'nenhum-dinossauro-encontrado-xyz';
    expect(tree.filteredCollections.value).toEqual([]);
  });

  it('should handle prompt for new request in collection and fallback names', () => {
    const tree = useCollectionTree();
    const colId = 'col-default-trex';

    const newItem = tree.addNewRequest(colId, 'Novo Fóssil Teste');
    expect(newItem.name).toBe('Novo Fóssil Teste');
    expect(newItem.type).toBe('request');

    const defaultReq = tree.addNewRequest(colId);
    expect(defaultReq.name).toBe('Nova Requisição');

    tree.addNewCollection();
    expect(tree.filteredCollections.value.some((c) => c.name === 'Nova Coleção')).toBe(true);
  });

  it('should start renaming request item on double click trigger', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }
    const item = col.items[0];
    expect(item).toBeDefined();
    if (!item) {
      return;
    }

    tree.startRenaming(item);
    expect(tree.editingItemId.value).toBe(item.id);
    expect(tree.editingItemName.value).toBe(item.name);
  });

  it('should save renamed request item and clear editing state', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }
    const item = col.items[0];
    expect(item).toBeDefined();
    if (!item) {
      return;
    }

    tree.startRenaming(item);
    tree.editingItemName.value = 'Triceratops Endpoint';
    tree.saveRename(col.id, item.id);

    expect(tree.editingItemId.value).toBeNull();
    const updatedCol = tree.filteredCollections.value.find((c) => c.id === col.id);
    const updatedItem = updatedCol?.items.find((i) => i.id === item.id);
    expect(updatedItem?.name).toBe('Triceratops Endpoint');
  });

  it('should cancel renaming and leave item name unchanged', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }
    const item = col.items[0];
    expect(item).toBeDefined();
    if (!item) {
      return;
    }

    const originalName = item.name;
    tree.startRenaming(item);
    tree.editingItemName.value = 'Should Not Save';
    tree.cancelRename();

    expect(tree.editingItemId.value).toBeNull();
    const targetCol = tree.filteredCollections.value.find((c) => c.id === col.id);
    const targetItem = targetCol?.items.find((i) => i.id === item.id);
    expect(targetItem?.name).toBe(originalName);
  });

  it('should close open tabs when deleting an entire collection', () => {
    const tree = useCollectionTree();
    const { tabs, openTab } = useRequest();

    tree.addNewCollection('Coleção Temporária');
    const tempCol = tree.filteredCollections.value.find(
      (c) => c.name === 'Coleção Temporária',
    );
    expect(tempCol).toBeDefined();
    if (!tempCol) {
      return;
    }

    const item1 = tree.addNewRequest(tempCol.id, 'Req Temp 1');
    expect(item1.auth).toEqual({ type: 'inherit' });
    const item2 = tree.addNewRequest(tempCol.id, 'Req Temp 2');

    openTab({
      id: item1.id,
      name: item1.name,
      method: 'GET',
      url: item1.url ?? '',
      params: [],
      headers: [],
      bodyType: 'none',
      body: '',
      isDirty: false,
    });

    openTab({
      id: item2.id,
      name: item2.name,
      method: 'GET',
      url: item2.url ?? '',
      params: [],
      headers: [],
      bodyType: 'none',
      body: '',
      isDirty: false,
    });

    expect(tabs.value.some((t) => t.id === item1.id)).toBe(true);
    expect(tabs.value.some((t) => t.id === item2.id)).toBe(true);

    tree.deleteCol(tempCol.id);

    expect(tabs.value.some((t) => t.id === item1.id)).toBe(false);
    expect(tabs.value.some((t) => t.id === item2.id)).toBe(false);
  });

  it('should close open tab when deleting an individual request item', () => {
    const tree = useCollectionTree();
    const { tabs, openTab } = useRequest();

    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }

    const item = tree.addNewRequest(col.id, 'Item Para Deletar');

    openTab({
      id: item.id,
      name: item.name,
      method: 'GET',
      url: item.url ?? '',
      params: [],
      headers: [],
      bodyType: 'none',
      body: '',
      isDirty: false,
    });

    expect(tabs.value.some((t) => t.id === item.id)).toBe(true);

    tree.deleteItm(col.id, item.id);

    expect(tabs.value.some((t) => t.id === item.id)).toBe(false);
  });

  it('should start renaming collection on double click trigger', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }

    tree.startRenamingCollection(col);
    expect(tree.editingCollectionId.value).toBe(col.id);
    expect(tree.editingCollectionName.value).toBe(col.name);
  });

  it('should save renamed collection and clear editing state', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }

    tree.startRenamingCollection(col);
    tree.editingCollectionName.value = 'Nova Coleção Renomeada';
    tree.saveRenameCollection(col.id);

    expect(tree.editingCollectionId.value).toBeNull();
    const target = tree.filteredCollections.value.find((c) => c.id === col.id);
    expect(target?.name).toBe('Nova Coleção Renomeada');
  });

  it('should cancel renaming collection and leave name unchanged', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) {
      return;
    }

    const originalName = col.name;
    tree.startRenamingCollection(col);
    tree.editingCollectionName.value = 'Ignorado';
    tree.cancelRenameCollection();

    expect(tree.editingCollectionId.value).toBeNull();
    const target = tree.filteredCollections.value.find((c) => c.id === col.id);
    expect(target?.name).toBe(originalName);
  });

  it('should auto-expand parent collection when item is selected', () => {
    const tree = useCollectionTree();
    tree.addNewCollection('Coleção Retraída');
    const targetCol = tree.filteredCollections.value.find(
      (c) => c.name === 'Coleção Retraída',
    );
    expect(targetCol).toBeDefined();
    if (!targetCol) {
      return;
    }

    const item = tree.addNewRequest(targetCol.id, 'Req Filha');
    tree.toggleExpand(targetCol.id);
    expect(tree.isExpanded(targetCol.id)).toBe(false);

    tree.select(item);
    expect(tree.isExpanded(targetCol.id)).toBe(true);
  });

  it('should ignore saveRename when editingItemId does not match or name is blank', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) return;
    const item = col.items[0];
    expect(item).toBeDefined();
    if (!item) return;

    tree.startRenaming(item);
    tree.saveRename(col.id, 'outro-id-diferente');
    expect(tree.editingItemId.value).toBe(item.id);

    tree.editingItemName.value = '   ';
    tree.saveRename(col.id, item.id);
    expect(tree.editingItemId.value).toBeNull();
  });

  it('should ignore saveRenameCollection when editingCollectionId does not match or name is blank', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) return;

    tree.startRenamingCollection(col);
    tree.saveRenameCollection('outro-col-id');
    expect(tree.editingCollectionId.value).toBe(col.id);

    tree.editingCollectionName.value = '   ';
    tree.saveRenameCollection(col.id);
    expect(tree.editingCollectionId.value).toBeNull();
  });

  it('should invoke onSelectItem callback when provided', () => {
    let selectedPayload: unknown = null;
    const tree = useCollectionTree((item) => {
      selectedPayload = item;
    });

    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) return;
    const item = col.items[0];
    expect(item).toBeDefined();
    if (!item) return;

    tree.select(item);
    expect(selectedPayload).toEqual(item);
  });

  it('should import a postman collection with variables to create an environment', () => {
    const tree = useCollectionTree();
    const postmanJson = {
      info: { name: 'Postman Import Test' },
      item: [
        {
          name: 'Folder',
          item: [
            {
              name: 'Request',
              request: {
                method: 'GET',
                url: { raw: 'https://test.com' }
              }
            }
          ]
        }
      ],
      variable: [
        { key: 'baseUrl', value: 'https://api.test.com' },
        { key: 'token', value: 'secret' }
      ]
    };
    
    tree.importPostmanCollection(JSON.stringify(postmanJson));
    const imported = tree.filteredCollections.value.find(c => c.name === 'Postman Import Test');
    expect(imported).toBeDefined();
    expect(imported?.items).toHaveLength(1);
    expect(imported?.items[0]?.name).toBe('Folder / Request');
  });

  it('should import a native trex collection and expand it', () => {
    const tree = useCollectionTree();
    const trexJson = {
      info: {
        name: 'Trex Export Test',
        schema: 'https://trex-http-client.dev/schemas/collection/v1.0.0/collection.json',
      },
      name: 'Trex Export Test',
      items: [
        {
          id: 'item-1',
          name: 'Dino Request',
          type: 'request',
          method: 'GET',
          url: 'https://trex.dev/api',
        },
      ],
    };

    tree.importCollection(JSON.stringify(trexJson));
    const imported = tree.filteredCollections.value.find((c) => c.name === 'Trex Export Test');
    expect(imported).toBeDefined();
    expect(imported?.items).toHaveLength(1);
    expect(imported?.items[0]?.name).toBe('Dino Request');
    expect(tree.isExpanded(imported?.id ?? '')).toBe(true);
  });

  it('should import a postman environment when passed to importCollection', () => {
    const tree = useCollectionTree();
    const { environments } = useEnvironments();
    const postmanEnvJson = JSON.stringify({
      id: '0626bf1e-4907-5e4b-b977-0ee44f4dd03b',
      name: 'DMCS-5101 ACL - Local',
      values: [
        { key: 'baseUrl', value: 'https://parceiro.localhost', type: 'default', enabled: true },
        { key: 'xsrf_token', value: '', type: 'secret', enabled: true },
      ],
      _postman_variable_scope: 'environment',
    });

    tree.importCollection(postmanEnvJson);
    const importedEnv = environments.value.find((e) => e.name === 'DMCS-5101 ACL - Local');
    expect(importedEnv).toBeDefined();
    expect(importedEnv?.variables).toHaveLength(2);
  });

  it('should trigger alert when import fails', () => {
    const tree = useCollectionTree();
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    tree.importCollection('invalid json');
    expect(alertMock).toHaveBeenCalledWith(
      'Erro ao importar arquivo. Certifique-se de que o arquivo é uma collection ou environment válido do Trex ou do Postman.',
    );
    alertMock.mockRestore();
  });

  it('should disable drag and drop when search query is active', () => {
    const tree = useCollectionTree();
    expect(tree.isDraggableDisabled.value).toBe(false);

    tree.searchQuery.value = 'teste';
    expect(tree.isDraggableDisabled.value).toBe(true);

    tree.searchQuery.value = '   ';
    expect(tree.isDraggableDisabled.value).toBe(false);
  });

  it('should handle reordering collections', () => {
    const tree = useCollectionTree();
    tree.addNewCollection('Col Alpha');
    tree.addNewCollection('Col Beta');

    const cols = [...tree.collections.value];
    const alphaIndex = cols.findIndex((c) => c.name === 'Col Alpha');
    const betaIndex = cols.findIndex((c) => c.name === 'Col Beta');
    expect(alphaIndex).toBeGreaterThanOrEqual(0);
    expect(betaIndex).toBeGreaterThanOrEqual(0);

    const reversed = [...cols].reverse();
    tree.handleReorderCollections(reversed);
    expect(tree.collections.value[0]?.id).toBe(reversed[0]?.id);
  });

  it('should handle reordering items within a collection', () => {
    const tree = useCollectionTree();
    const col = tree.filteredCollections.value[0];
    expect(col).toBeDefined();
    if (!col) return;

    const item1 = tree.addNewRequest(col.id, 'Req 1');
    const item2 = tree.addNewRequest(col.id, 'Req 2');

    const currentCol = tree.collections.value.find((c) => c.id === col.id);
    expect(currentCol).toBeDefined();
    if (!currentCol) return;

    tree.handleReorderItems(col.id, [item2, item1]);
    const updatedCol = tree.collections.value.find((c) => c.id === col.id);
    expect(updatedCol?.items[0]?.id).toBe(item2.id);
    expect(updatedCol?.items[1]?.id).toBe(item1.id);
  });

  it('should manage context menu and execute its actions', () => {
    const createObjectURLMock = vi.fn().mockReturnValue('blob:mock-url');
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = vi.fn();
    const linkClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    const tree = useCollectionTree();
    const col = tree.collections.value[0];
    expect(col).toBeDefined();
    if (!col) return;

    expect(tree.isContextMenuOpen.value).toBe(false);

    const mockEvent = new MouseEvent('contextmenu', { clientX: 250, clientY: 350 });
    tree.openCollectionContextMenu(mockEvent, col);

    expect(tree.isContextMenuOpen.value).toBe(true);
    expect(tree.contextMenuPos.value).toEqual({ x: 250, y: 350 });
    expect(tree.contextMenuCollection.value?.id).toBe(col.id);

    const items = tree.contextMenuItems.value;
    expect(items).toHaveLength(8);

    const authAction = items.find((i) => i.id === 'collection-auth');
    expect(authAction).toBeDefined();
    authAction?.action();
    expect(tree.isCollectionSettingsOpen.value).toBe(true);
    expect(tree.settingsCollection.value?.id).toBe(col.id);
    tree.closeCollectionSettings();
    expect(tree.isCollectionSettingsOpen.value).toBe(false);

    const runAction = items.find((i) => i.id === 'run-collection');
    runAction?.action();
    expect(tree.isRunnerModalOpen.value).toBe(true);
    expect(tree.runnerModalCollection.value?.id).toBe(col.id);
    tree.closeRunnerModal();
    expect(tree.isRunnerModalOpen.value).toBe(false);

    const addAction = items.find((i) => i.id === 'add-request');
    addAction?.action();

    const dupAction = items.find((i) => i.id === 'duplicate-collection');
    dupAction?.action();
    expect(tree.collections.value.some((c) => c.name.includes('(Cópia)'))).toBe(true);

    const renameAction = items.find((i) => i.id === 'rename-collection');
    renameAction?.action();
    expect(tree.editingCollectionId.value).toBe(col.id);

    const exportAction = items.find((i) => i.id === 'export-collection');
    exportAction?.action();
    expect(createObjectURLMock).toHaveBeenCalled();
    expect(linkClickSpy).toHaveBeenCalled();

    tree.exportCol('unknown-col');

    const createObjectURLSpy = vi.spyOn(window.URL, 'createObjectURL').mockImplementationOnce(() => {
      throw new Error('ObjectURL failed');
    });
    tree.exportCol(col.id);
    createObjectURLSpy.mockRestore();

    const clearAction = items.find((i) => i.id === 'clear-statuses');
    clearAction?.action();

    const deleteAction = items.find((i) => i.id === 'delete-collection');
    deleteAction?.action();

    tree.closeContextMenu();
    expect(tree.isContextMenuOpen.value).toBe(false);
    expect(tree.contextMenuItems.value).toEqual([]);

    linkClickSpy.mockRestore();
  });

  it('should manage import mode modal and scan folders for collection and environment files', async () => {
    const { environments, activeEnvironment, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    [...environments.value].forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);

    const tree = useCollectionTree();
    expect(tree.isImportModalOpen.value).toBe(false);

    tree.openImportModal();
    expect(tree.isImportModalOpen.value).toBe(true);
    tree.closeImportModal();
    expect(tree.isImportModalOpen.value).toBe(false);

    const folderCol = new File(
      [JSON.stringify({ info: { name: 'Zendesk API' }, item: [] })],
      'zendesk.collection.json',
      { type: 'application/json' },
    );
    Object.defineProperty(folderCol, 'webkitRelativePath', {
      value: 'zendesk/zendesk.collection.json',
      configurable: true,
    });

    const folderEnv = new File(
      [
        JSON.stringify({
          name: 'Zendesk Local',
          values: [{ key: 'token', value: 'z-123', enabled: true }],
          _postman_variable_scope: 'environment',
        }),
      ],
      'zendesk.environment.json',
      { type: 'application/json' },
    );
    Object.defineProperty(folderEnv, 'webkitRelativePath', {
      value: 'zendesk/zendesk.environment.json',
      configurable: true,
    });

    await tree.handleFilesImport([folderCol, folderEnv], 'folder');

    expect(tree.collections.value.some((c) => c.name === 'Zendesk API')).toBe(true);
    expect(environments.value.some((e) => e.name === 'Zendesk Local')).toBe(true);
    expect(activeEnvironment.value?.name).toBe('Zendesk Local');
    expect(tree.importFeedback.value).toBe('Importado: 1 coleção e 1 ambiente.');

    tree.clearImportFeedback();
    expect(tree.importFeedback.value).toBeNull();

    const folderColTwo = new File(
      [JSON.stringify({ info: { name: 'Zendesk API Two' }, item: [] })],
      'zendesk-two.collection.json',
      { type: 'application/json' },
    );
    const folderEnvTwo = new File(
      [
        JSON.stringify({
          name: 'Zendesk Prod',
          values: [{ key: 'token', value: 'p-456', enabled: true }],
          _postman_variable_scope: 'environment',
        }),
      ],
      'zendesk-prod.environment.json',
      { type: 'application/json' },
    );

    await tree.handleFilesImport([folderCol, folderColTwo, folderEnv, folderEnvTwo], 'folder');
    expect(tree.importFeedback.value).toBe('Importado: 2 coleções e 2 ambientes.');

    tree.setFileInputRef(null);
    tree.setFolderInputRef(null);

    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    const invalidJsonFile = new File(['invalid'], 'broken.json', { type: 'application/json' });
    await tree.handleFilesImport([invalidJsonFile], 'folder');
    expect(alertMock).toHaveBeenCalledWith(
      'Nenhuma collection ou environment válido encontrado na pasta selecionada.',
    );

    await tree.handleFilesImport([invalidJsonFile], 'file');
    expect(alertMock).toHaveBeenCalledWith(
      'Erro ao importar arquivo. Certifique-se de que o arquivo é uma collection ou environment válido do Trex ou do Postman.',
    );

    await tree.handleFilesImport(null, 'folder');
    alertMock.mockRestore();
  });
});
