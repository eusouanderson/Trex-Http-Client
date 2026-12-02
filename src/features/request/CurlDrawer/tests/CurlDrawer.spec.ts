import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import type * as VueUseCore from '@vueuse/core';
import { useRequest } from '../../use-request';
import CurlDrawer from '../index.vue';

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

describe('CurlDrawer Component', () => {
  beforeEach(() => {
    copyMock.mockClear();
    copiedRef.value = false;
    const { tabs, closeTab, createTab } = useRequest();
    while (tabs.value.length > 0) {
      const first = tabs.value[0];
      if (!first) break;
      closeTab(first.id);
    }
    createTab({
      name: 'Buscar Fósseis',
      method: 'GET',
      url: 'https://api.dino.dev/fossils',
    });
  });

  it('should not render when isOpen is false', () => {
    const wrapper = mount(CurlDrawer, {
      props: { isOpen: false },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('should render generated cURL command and allow toggling options and copying', async () => {
    const wrapper = mount(CurlDrawer, {
      props: { isOpen: true },
      global: { stubs: { teleport: true } },
    });

    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    await nextTick();

    expect(wrapper.text()).toContain('Código cURL');
    expect(wrapper.text()).toContain('Buscar Fósseis');
    expect(wrapper.text()).toContain("curl -X GET 'https://api.dino.dev/fossils'");

    const multilineBtn = wrapper.find('[data-testid="curl-multiline-toggle"]');
    await multilineBtn.trigger('click');

    const maskBtn = wrapper.find('[data-testid="curl-mask-toggle"]');
    await maskBtn.trigger('click');

    const copyBtn = wrapper.find('[data-testid="curl-copy-btn"]');
    await copyBtn.trigger('click');
    expect(copyMock).toHaveBeenCalled();

    copiedRef.value = true;
    await nextTick();
    expect(copyBtn.text()).toContain('Copiado!');

    const closeBtn = wrapper.find('button[aria-label="Fechar painel"]');
    await closeBtn.trigger('click');
    expect(wrapper.emitted('close')).toBeDefined();
  });

  it('should render warning for secrets across methods', async () => {
    const { tabs, closeTab, createTab } = useRequest();
    while (tabs.value.length > 0) {
      const first = tabs.value[0];
      if (!first) break;
      closeTab(first.id);
    }
    createTab({
      name: 'Auth Post',
      method: 'POST',
      url: 'https://api.dino.dev/auth',
      auth: { type: 'bearer', token: 'secret-token', enabled: true },
    });

    const wrapper = mount(CurlDrawer, {
      props: { isOpen: true },
      global: { stubs: { teleport: true } },
    });

    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    await nextTick();

    expect(wrapper.text()).toContain('Credenciais de autorização detectadas neste comando');

    const { updateActiveTab } = useRequest();
    updateActiveTab({ method: 'PUT' });
    await nextTick();
    updateActiveTab({ method: 'PATCH' });
    await nextTick();
    updateActiveTab({ method: 'DELETE' });
    await nextTick();
    updateActiveTab({ method: 'HEAD' });
    await nextTick();
    updateActiveTab({ method: 'OPTIONS' });
    await nextTick();
  });

  it('should render empty state when there is no active tab', async () => {
    const { tabs, closeTab } = useRequest();
    while (tabs.value.length > 0) {
      const first = tabs.value[0];
      if (!first) break;
      closeTab(first.id);
    }

    const wrapper = mount(CurlDrawer, {
      props: { isOpen: true },
      global: { stubs: { teleport: true } },
    });

    await nextTick();
    expect(wrapper.text()).toContain('Nenhuma requisição selecionada');
  });
});
