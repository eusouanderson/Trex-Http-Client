import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { useEnvironments } from '../../use-environments';
import EnvironmentSelector from '../index.vue';

describe('EnvironmentSelector Component', () => {
  beforeEach(() => {
    localStorage.clear();
    const { environments, createEnvironment, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    [...environments.value].forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);
    createEnvironment('Dev Env');
  });

  it('should render custom dropdown trigger and emit openManager when manage option is clicked', async () => {
    const wrapper = mount(EnvironmentSelector);
    const trigger = wrapper.find('button[aria-label="Selecionar ambiente ativo"]');
    expect(trigger.exists()).toBe(true);
    expect(trigger.text()).toContain('Sem Ambiente');

    await trigger.trigger('click');
    expect(wrapper.find('[role="listbox"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Dev Env');

    const manageBtn = wrapper.find('[data-testid="env-manage-option"]');
    await manageBtn.trigger('click');

    expect(wrapper.emitted('openManager')).toBeDefined();
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);
  });

  it('should not render standalone globe button with Gerenciar Ambientes title', () => {
    const wrapper = mount(EnvironmentSelector);
    const globeButton = wrapper.find('button[title*="Gerenciar Ambientes"]');
    expect(globeButton.exists()).toBe(false);
  });

  it('should change active environment when an environment option is clicked and clear on Sem Ambiente', async () => {
    const { environments, activeEnvironment } = useEnvironments();
    const envId = environments.value[0]?.id ?? '';

    const wrapper = mount(EnvironmentSelector);
    const trigger = wrapper.find('button[aria-label="Selecionar ambiente ativo"]');

    await trigger.trigger('click');
    const envOption = wrapper.find(`[data-testid="env-option-${envId}"]`);
    await envOption.trigger('click');

    expect(activeEnvironment.value?.id).toBe(envId);
    expect(trigger.text()).toContain('Dev Env');

    await trigger.trigger('click');
    const noneOption = wrapper.find('[data-testid="env-option-none"]');
    expect(wrapper.find(`[data-testid="env-option-${envId}"]`).attributes('aria-selected')).toBe('true');
    await noneOption.trigger('click');

    expect(activeEnvironment.value).toBeNull();
    expect(trigger.text()).toContain('Sem Ambiente');
  });

  it('should close menu on Escape key and click outside, and show empty state when no environments exist', async () => {
    const { environments, deleteEnvironment } = useEnvironments();
    [...environments.value].forEach((env) => {
      deleteEnvironment(env.id);
    });

    const wrapper = mount(EnvironmentSelector, {
      attachTo: document.body,
    });

    const trigger = wrapper.find('button[aria-label="Selecionar ambiente ativo"]');
    await trigger.trigger('click');
    expect(wrapper.text()).toContain('Nenhum ambiente criado');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);

    await trigger.trigger('click');
    expect(wrapper.find('[role="listbox"]').exists()).toBe(true);
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await nextTick();
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);

    wrapper.unmount();
  });
});
