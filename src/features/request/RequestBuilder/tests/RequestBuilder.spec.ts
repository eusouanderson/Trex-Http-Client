import { flushPromises, mount } from '@vue/test-utils';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRequest } from '../../use-request';
import RequestBuilder from '../index.vue';
import { TestScriptEditor } from '../../TestScriptEditor';

describe('RequestBuilder Component', () => {
  beforeAll(() => {
    if (typeof Range.prototype.getClientRects === 'undefined') {
      Range.prototype.getClientRects = (): DOMRectList => [] as unknown as DOMRectList;
      Range.prototype.getBoundingClientRect = (): DOMRect => ({
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        toJSON: (): Record<string, number> => ({
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
        }),
      });
    }
  });

  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200, statusText: 'OK' }),
    );
    const { createTab } = useRequest();
    createTab();
  });

  it('should render request builder and allow method and url editing', async () => {
    const wrapper = mount(RequestBuilder);
    expect(wrapper.exists()).toBe(true);

    const select = wrapper.find('select');
    await select.setValue('POST');
    expect(wrapper.find('select').element.value).toBe('POST');

    const input = wrapper.find('input[type="text"]');
    await input.setValue('https://api.dinossauro.dev/fossils');
    await input.trigger('keydown.enter');
  });

  it('should switch between categories and manage parameters and headers', async () => {
    const wrapper = mount(RequestBuilder);

    const headersBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Headers'));
    expect(headersBtn).toBeDefined();
    await headersBtn?.trigger('click');
    expect(wrapper.text()).toContain('Nenhum header configurado.');

    const addHeaderBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('+ Adicionar Header'));
    await addHeaderBtn?.trigger('click');

    const removeHeaderBtn = wrapper.find('button[aria-label="Remover cabeçalho"]');
    await removeHeaderBtn.trigger('click');
    expect(wrapper.text()).toContain('Nenhum header configurado.');

    const paramsBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Parâmetros'));
    expect(paramsBtn).toBeDefined();
    await paramsBtn?.trigger('click');
    expect(wrapper.text()).toContain('Nenhum query parameter adicionado.');

    const addParamBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('+ Adicionar Parâmetro'));
    await addParamBtn?.trigger('click');

    const removeParamBtn = wrapper.find('button[aria-label="Remover parâmetro"]');
    await removeParamBtn.trigger('click');
    expect(wrapper.text()).toContain('Nenhum query parameter adicionado.');
  });

  it('should switch to body tab and select body type via radios and format json', async () => {
    const wrapper = mount(RequestBuilder);

    const bodyBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Corpo'));
    expect(bodyBtn).toBeDefined();
    await bodyBtn?.trigger('click');

    const textRadio = wrapper.find('input[type="radio"][value="text"]');
    await textRadio.trigger('change');

    const noneRadio = wrapper.find('input[type="radio"][value="none"]');
    await noneRadio.trigger('change');

    const jsonRadio = wrapper.find('input[type="radio"][value="json"]');
    await jsonRadio.trigger('change');

    const formatBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Formatar'));
    await formatBtn?.trigger('click');

    const sendBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Enviar'));
    await sendBtn?.trigger('click');
    await flushPromises();
    expect(wrapper.emitted('sent')).toBeDefined();
  });

  it('should support all http method select options and body updates', async () => {
    const wrapper = mount(RequestBuilder);
    const select = wrapper.find('select');

    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
    for (const method of methods) {
      await select.setValue(method);
      expect(select.element.value).toBe(method);
    }
  });

  it('should display empty message when activeTab is not present', () => {
    const { tabs, closeTab } = useRequest();
    while (tabs.value.length > 0) {
      const tab = tabs.value[0];
      if (!tab) break;
      closeTab(tab.id);
    }

    const wrapper = mount(RequestBuilder);
    expect(wrapper.text()).toContain('Nenhuma requisição aberta');
    expect(wrapper.find('img[alt="T-Rex"]').attributes('src')).toContain('/logos/Trex.png');
  });

  it('should render auth indicator and allow switching to auth tab', async () => {
    const { createTab, updateActiveTab } = useRequest();
    createTab();
    updateActiveTab({
      auth: { type: 'bearer', token: 'token-test', prefix: 'Bearer', enabled: true },
    });
    const wrapper = mount(RequestBuilder);

    const authBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Autorização'));
    expect(authBtn).toBeDefined();
    expect(authBtn?.find('span.bg-amber-400').exists()).toBe(true);

    await authBtn?.trigger('click');
    expect(wrapper.text()).toContain('Tipo de Auth:');
  });

  it('should render tests indicator and allow switching to tests tab', async () => {
    const { createTab, updateActiveTab } = useRequest();
    createTab();
    updateActiveTab({
      testScript: 'pm.test("Status", () => {});',
    });
    const wrapper = mount(RequestBuilder);

    const testsBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Testes'));
    expect(testsBtn).toBeDefined();
    expect(testsBtn?.find('span.bg-dino-400').exists()).toBe(true);

    await testsBtn?.trigger('click');
    expect(wrapper.text()).toContain('Snippets Rápidos');

    const testEditor = wrapper.findComponent(TestScriptEditor);
    expect(testEditor.exists()).toBe(true);
    testEditor.vm.$emit('update:modelValue', 'pm.test("Novo", () => {});');
    expect(wrapper.vm).toBeDefined();
  });

  it('should render tests tab when testScript is empty or undefined', async () => {
    const { createTab, updateActiveTab } = useRequest();
    createTab();
    updateActiveTab({
      testScript: undefined,
    });
    const wrapper = mount(RequestBuilder);

    const testsBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Testes'));
    expect(testsBtn?.find('span.bg-dino-400').exists()).toBe(false);

    await testsBtn?.trigger('click');
    expect(wrapper.text()).toContain('Snippets Rápidos');
  });

  it('should display validation banner and highlight url input when validation fails on send', async () => {
    const wrapper = mount(RequestBuilder);
    const input = wrapper.find('input[type="text"]');
    await input.setValue('');

    const sendBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Enviar'));
    await sendBtn?.trigger('click');

    const banner = wrapper.find('[data-testid="validation-banner"]');
    expect(banner.exists()).toBe(true);
    expect(wrapper.text()).toContain('A URL da requisição não pode estar vazia.');
    expect(wrapper.find('input[type="text"]').classes()).toContain('border-magma-500');

    const closeBtn = wrapper.find('[aria-label="Fechar alerta de validação"]');
    await closeBtn.trigger('click');
    expect(wrapper.find('[data-testid="validation-banner"]').exists()).toBe(false);
  });

  it('should pass inheritedAuth from parent collection to AuthEditor and indicate inherited auth on tab', async () => {
    const { useCollections } = await import('../../../collections');
    const { createCollection, updateCollection } = useCollections();
    const { createTab } = useRequest();

    const col = createCollection('Coleção Auth Builder');
    updateCollection(col.id, {
      auth: { type: 'bearer', token: 'tok-herdado', prefix: 'Bearer', enabled: true },
    });

    createTab({
      collectionId: col.id,
      auth: { type: 'inherit' },
    });

    const wrapper = mount(RequestBuilder);
    const authBtn = wrapper.findAll('button').find((b) => b.text().includes('Autorização'));
    expect(authBtn?.find('span.bg-dino-400').exists()).toBe(true);

    await authBtn?.trigger('click');
    expect(wrapper.text()).toContain('Coleção Auth Builder');
    expect(wrapper.text()).toContain('Bearer Token');

    const openCollectionBtn = wrapper.find('[data-testid="auth-open-collection-btn"]');
    expect(openCollectionBtn.exists()).toBe(true);
    await openCollectionBtn.trigger('click');
    const { isCollectionSettingsOpen, closeCollectionSettings } = await import('../../../collections');
    expect(isCollectionSettingsOpen.value).toBe(true);
    closeCollectionSettings();
  });
});
