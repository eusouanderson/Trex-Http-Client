import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import type * as VueUseCore from '@vueuse/core';
import { useEnvironments } from '../../use-environments';
import EnvironmentQuickDrawer from '../index.vue';

const copyMock = vi.fn().mockResolvedValue(undefined);

vi.mock('@vueuse/core', async (importOriginal) => {
  const actual = await importOriginal<typeof VueUseCore>();
  return {
    ...actual,
    useClipboard: vi.fn(() => ({
      copy: copyMock,
    })),
  };
});

describe('EnvironmentQuickDrawer Component', () => {
  beforeEach(() => {
    copyMock.mockClear();
    localStorage.clear();
    const { environments, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    [...environments.value].forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);
  });

  it('should not render dialog when isOpen is false', () => {
    const wrapper = mount(EnvironmentQuickDrawer, {
      props: { isOpen: false },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('should render empty state when no active environment and allow activating an existing one', async () => {
    const { createEnvironment, activeEnvironment } = useEnvironments();
    const devEnv = createEnvironment('Local Dev');

    const wrapper = mount(EnvironmentQuickDrawer, {
      props: { isOpen: true },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.text()).toContain('Nenhum ambiente ativo');
    const backdrop = wrapper.find('[data-testid="side-drawer-backdrop"]');
    expect(backdrop.exists()).toBe(true);
    expect(backdrop.classes()).toContain('bg-transparent');
    expect(backdrop.classes()).not.toContain('backdrop-blur-sm');
    expect(backdrop.classes()).not.toContain('bg-black/55');
    const activateBtn = wrapper.findAll('button').find((b) => b.text().includes('Local Dev'));
    expect(activateBtn).toBeDefined();
    await activateBtn?.trigger('click');

    expect(activeEnvironment.value?.id).toBe(devEnv.id);
  });

  it('should allow adding, searching, editing, masking, copying, and removing variables', async () => {
    const { createEnvironment, updateEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('ACL Local');
    env.variables = [
      { id: 'v1', key: 'baseUrl', value: 'https://parceiro.localhost', enabled: true },
      { id: 'v2', key: 'token', value: 'secret-abc', enabled: true },
    ];
    updateEnvironment(env);
    setActiveEnvironment(env.id);

    const wrapper = mount(EnvironmentQuickDrawer, {
      props: { isOpen: true },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.text()).toContain('Variáveis do Ambiente');
    expect(wrapper.text()).toContain('ACL Local');

    const searchInput = wrapper.find('input[aria-label="Filtrar variáveis do ambiente"]');
    await searchInput.setValue('base');
    expect(wrapper.findAll('input[aria-label="Nome da variável"]')).toHaveLength(1);
    await searchInput.setValue('inexistente');
    expect(wrapper.text()).toContain('Nenhuma variável encontrada.');
    await searchInput.setValue('');

    const keyInput = wrapper.find('input[aria-label="Nome da variável"]');
    await keyInput.setValue('apiUrl');

    const valueInput = wrapper.find('input[aria-label="Valor da variável"]');
    expect(valueInput.attributes('type')).toBe('text');
    await valueInput.setValue('https://api.localhost');

    const toggleMaskBtn = wrapper.find('button[aria-label="Alternar visibilidade do valor"]');
    await toggleMaskBtn.trigger('click');
    expect(valueInput.attributes('type')).toBe('password');

    const copyBtn = wrapper.find('button[aria-label="Copiar referência da variável"]');
    await copyBtn.trigger('click');
    expect(copyMock).toHaveBeenCalledWith('{{apiUrl}}');

    const checkbox = wrapper.find('input[aria-label="Habilitar variável"]');
    await checkbox.setValue(false);

    const addVarBtn = wrapper.findAll('button').find((b) => b.text().includes('Nova Variável'));
    await addVarBtn?.trigger('click');
    expect(wrapper.findAll('input[aria-label="Nome da variável"]')).toHaveLength(3);

    const removeBtn = wrapper.find('button[aria-label="Remover variável"]');
    await removeBtn.trigger('click');
    expect(wrapper.findAll('input[aria-label="Nome da variável"]')).toHaveLength(2);

    const toggleAllBtn = wrapper.find('[data-testid="quick-env-toggle-all-masks"]');
    await toggleAllBtn.trigger('click');

    const manageBtn = wrapper.find('[data-testid="quick-env-open-manager"]');
    await manageBtn.trigger('click');
    expect(wrapper.emitted('openManager')).toBeDefined();
    expect(wrapper.emitted('close')).toBeDefined();
    expect(wrapper.html()).not.toContain('fossil-');
  });
});
