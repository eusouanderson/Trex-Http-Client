import { describe, it, expect, beforeEach, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import type * as VueUseCore from '@vueuse/core';
import { useRequest } from '../../use-request';
import { useEnvironments } from '../../../environments';
import { useCollections } from '../../../collections';
import { useCurlDrawer } from '../use-curl-drawer';

const copyMock = vi.fn().mockResolvedValue(undefined);
const copiedRef = ref(false);

vi.mock('@vueuse/core', async (importOriginal) => {
  const actual = await importOriginal<typeof VueUseCore>();
  return {
    ...actual,
    useClipboard: vi.fn(() => ({
      copy: copyMock,
      copied: copiedRef,
    })),
  };
});

describe('useCurlDrawer', () => {
  beforeEach(() => {
    copyMock.mockClear();
    copiedRef.value = false;
    localStorage.clear();
    const { tabs, closeTab, createTab } = useRequest();
    while (tabs.value.length > 0) {
      const first = tabs.value[0];
      if (!first) break;
      closeTab(first.id);
    }
    createTab({
      name: 'Teste cURL',
      method: 'POST',
      url: '{{host}}/api/items',
      headers: [{ id: 'h1', key: 'X-Api', value: '123', enabled: true }],
      params: [{ id: 'p1', key: 'page', value: '1', enabled: true }],
      bodyType: 'json',
      body: '{"ok":true}',
    });

    const { environments, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    [...environments.value].forEach((e) => {
      deleteEnvironment(e.id);
    });
    setActiveEnvironment(null);
  });

  it('should generate cURL command for active tab and update on options toggle', async () => {
    const { createEnvironment, updateEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Local');
    env.variables.push({ id: 'v1', key: 'host', value: 'https://local.test', enabled: true });
    updateEnvironment(env);
    setActiveEnvironment(env.id);

    const drawer = useCurlDrawer({ isOpen: true }, vi.fn());
    expect(drawer.activeEnvironmentName.value).toBe('Local');
    await drawer.refreshCurl();
    await nextTick();

    const closedDrawer = useCurlDrawer({ isOpen: false }, vi.fn());
    expect(closedDrawer.curlCommand.value).toBe('');

    expect(drawer.curlCommand.value).toContain("curl -X POST 'https://local.test/api/items?page=1'");
    expect(drawer.curlCommand.value).toContain('\\\n');

    drawer.toggleMultiline();
    await nextTick();
    await new Promise((r) => setTimeout(r, 20));
    expect(drawer.isMultiline.value).toBe(false);
    expect(drawer.curlCommand.value).not.toContain('\\\n');

    drawer.toggleMaskSecrets();
    expect(drawer.maskSecrets.value).toBe(true);
  });

  it('should clear command when no active tab exists and find parent collection when collectionId matches', async () => {
    const { collections } = useCollections();
    const firstCol = collections.value[0];
    const { tabs, closeTab, createTab, setActiveTab } = useRequest();

    const drawer = useCurlDrawer({ isOpen: true }, vi.fn());

    const tabWithUnknownCol = createTab({
      name: 'Coleção Inexistente',
      collectionId: 'non-existent-col-id',
      url: 'https://api.dino.dev/other',
    });
    setActiveTab(tabWithUnknownCol.id);
    await drawer.refreshCurl();
    expect(drawer.curlCommand.value).toContain('https://api.dino.dev/other');

    const tabWithCol = createTab({
      name: 'Com Coleção',
      collectionId: firstCol?.id,
      url: 'https://api.dino.dev/test',
      auth: { type: 'bearer', token: 'secret-123', enabled: true },
    });
    setActiveTab(tabWithCol.id);

    await drawer.refreshCurl();
    expect(drawer.hasSecrets.value).toBe(true);
    expect(drawer.curlCommand.value).toContain('secret-123');

    while (tabs.value.length > 0) {
      const first = tabs.value[0];
      if (!first) break;
      closeTab(first.id);
    }

    await drawer.refreshCurl();
    expect(drawer.curlCommand.value).toBe('');
    expect(drawer.resolvedUrl.value).toBe('');
    expect(drawer.hasSecrets.value).toBe(false);
  });

  it('should copy cURL command and emit close', async () => {
    const closeSpy = vi.fn();
    const drawer = useCurlDrawer({ isOpen: true }, closeSpy);
    await drawer.refreshCurl();

    await drawer.copyCurl();
    expect(copyMock).toHaveBeenCalledWith(drawer.curlCommand.value);

    drawer.close();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
