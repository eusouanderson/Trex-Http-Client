import { nextTick, ref } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRequest } from '../../../request';
import type { Collection } from '../../interfaces';
import { useCollections } from '../../use-collections';
import {
  closeCollectionSettings,
  isCollectionSettingsOpen,
  openCollectionSettings,
  settingsCollection,
  useCollectionSettingsDrawer,
} from '../use-collection-settings-drawer';

describe('useCollectionSettingsDrawer', () => {
  beforeEach(() => {
    closeCollectionSettings();
  });

  it('should open and close global collection settings drawer state by collection id', () => {
    const { createCollection } = useCollections();
    const col = createCollection('Coleção Compartilhada');

    expect(isCollectionSettingsOpen.value).toBe(false);
    expect(settingsCollection.value).toBeNull();

    openCollectionSettings(col.id);
    expect(isCollectionSettingsOpen.value).toBe(true);
    expect(settingsCollection.value?.id).toBe(col.id);

    openCollectionSettings('non-existent-collection');
    expect(settingsCollection.value).toBeNull();

    closeCollectionSettings();
    expect(isCollectionSettingsOpen.value).toBe(false);
    expect(settingsCollection.value).toBeNull();
  });

  it('should compute counts, update collection metadata and auth, and apply inherit to all requests', async () => {
    const { createCollection, addItem, collections } = useCollections();
    const { openTab, tabs } = useRequest();

    const col = createCollection('API Auth');
    const req1 = addItem(col.id, {
      name: 'Req 1',
      type: 'request',
      auth: { type: 'none' },
    });
    addItem(col.id, {
      name: 'Req 2',
      type: 'request',
      auth: { type: 'inherit' },
    });
    addItem(col.id, {
      name: 'Folder',
      type: 'folder',
    });

    openTab({
      id: req1.id,
      collectionId: col.id,
      name: req1.name,
      method: 'GET',
      url: 'https://api.dino.dev/1',
      params: [],
      headers: [],
      bodyType: 'none',
      body: '',
      auth: { type: 'none' },
      isDirty: false,
    });

    const col2 = createCollection('API Auth 2');
    const selectedId = ref<string>(col.id);
    const emitClose = vi.fn();
    const targetCol = (): Collection | null =>
      collections.value.find((c) => c.id === selectedId.value) ?? null;
    const drawer = useCollectionSettingsDrawer(() => targetCol(), emitClose);

    expect(drawer.requestCount.value).toBe(2);
    expect(drawer.inheritingRequestsCount.value).toBe(1);
    expect(drawer.overriddenRequestsCount.value).toBe(1);

    drawer.updateName('API Auth Atualizada');
    drawer.updateDescription('Descrição da coleção');
    drawer.updateAuth({ type: 'bearer', token: '{{jwt}}', prefix: 'Bearer', enabled: true });

    expect(targetCol()?.name).toBe('API Auth Atualizada');
    expect(targetCol()?.description).toBe('Descrição da coleção');
    expect(targetCol()?.auth).toEqual({
      type: 'bearer',
      token: '{{jwt}}',
      prefix: 'Bearer',
      enabled: true,
    });
    expect(drawer.authSummary.value.isConfigured).toBe(true);

    drawer.applyInheritToAllRequests();
    expect(drawer.inheritingRequestsCount.value).toBe(2);
    expect(drawer.overriddenRequestsCount.value).toBe(0);
    expect(drawer.appliedFeedback.value).toBe(true);

    selectedId.value = col2.id;
    await nextTick();
    expect(drawer.appliedFeedback.value).toBe(false);

    const openReqTab = tabs.value.find((t) => t.id === req1.id);
    expect(openReqTab?.auth).toEqual({ type: 'inherit' });

    drawer.close();
    expect(emitClose).toHaveBeenCalled();
  });

  it('should safely ignore mutations when collection is null', () => {
    const emitClose = vi.fn();
    const drawer = useCollectionSettingsDrawer(() => null, emitClose);

    expect(drawer.requestCount.value).toBe(0);
    expect(drawer.collectionAuth.value).toEqual({ type: 'none' });
    expect(drawer.authSummary.value.isConfigured).toBe(false);

    drawer.updateName('Ignored');
    drawer.updateDescription('Ignored');
    drawer.updateAuth({ type: 'none' });
    drawer.applyInheritToAllRequests();
    expect(drawer.appliedFeedback.value).toBe(false);
  });
});
