import { describe, it, expect, beforeEach, vi } from 'vitest';
import type * as VueUseCore from '@vueuse/core';
import { useEnvironments } from '../../use-environments';
import { useEnvironmentQuickDrawer } from '../use-environment-quick-drawer';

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

describe('useEnvironmentQuickDrawer', () => {
  beforeEach(() => {
    copyMock.mockClear();
    localStorage.clear();
    const { environments, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    [...environments.value].forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);
  });

  it('should expose environments, activeEnvironment, and filter variables by searchQuery', () => {
    const { createEnvironment, updateEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Local');
    env.variables = [
      { id: 'v1', key: 'baseUrl', value: 'https://parceiro.localhost', enabled: true },
      { id: 'v2', key: 'xsrf_token', value: 'secret-123', enabled: false },
    ];
    updateEnvironment(env);
    setActiveEnvironment(env.id);

    const drawer = useEnvironmentQuickDrawer(vi.fn(), vi.fn());
    expect(drawer.activeEnvironment.value?.id).toBe(env.id);
    expect(drawer.filteredVariables.value).toHaveLength(2);
    expect(drawer.enabledCount.value).toBe(1);

    drawer.searchQuery.value = 'base';
    expect(drawer.filteredVariables.value).toHaveLength(1);
    expect(drawer.filteredVariables.value[0]?.key).toBe('baseUrl');

    drawer.searchQuery.value = 'secret';
    expect(drawer.filteredVariables.value).toHaveLength(1);
    expect(drawer.filteredVariables.value[0]?.key).toBe('xsrf_token');
  });

  it('should add, update, and remove variables on the active environment', () => {
    const { createEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Dev');
    setActiveEnvironment(env.id);

    const drawer = useEnvironmentQuickDrawer(vi.fn(), vi.fn());
    drawer.addVariable();
    expect(drawer.filteredVariables.value).toHaveLength(1);

    const varId = drawer.filteredVariables.value[0]?.id ?? '';
    drawer.updateVariable(varId, 'key', 'api_host');
    drawer.updateVariable(varId, 'value', 'https://api.dev');
    drawer.updateVariable(varId, 'enabled', false);

    const updated = drawer.filteredVariables.value[0];
    expect(updated?.key).toBe('api_host');
    expect(updated?.value).toBe('https://api.dev');
    expect(updated?.enabled).toBe(false);

    drawer.updateVariable('unknown-id', 'key', 'ignored');
    drawer.removeVariable(varId);
    expect(drawer.filteredVariables.value).toHaveLength(0);
  });

  it('should handle variable operations safely when no active environment exists', () => {
    const drawer = useEnvironmentQuickDrawer(vi.fn(), vi.fn());
    expect(drawer.filteredVariables.value).toEqual([]);
    expect(drawer.enabledCount.value).toBe(0);

    drawer.addVariable();
    drawer.updateVariable('v1', 'key', 'test');
    drawer.removeVariable('v1');
    drawer.toggleAllMasks();
    expect(drawer.areAllMasked.value).toBe(false);
    expect(drawer.filteredVariables.value).toEqual([]);
  });

  it('should toggle per-variable mask and global mask state', () => {
    const { createEnvironment, updateEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('MaskEnv');
    env.variables = [
      { id: 'v1', key: 'k1', value: 'val1', enabled: true },
      { id: 'v2', key: 'k2', value: 'val2', enabled: true },
    ];
    updateEnvironment(env);
    setActiveEnvironment(env.id);

    const drawer = useEnvironmentQuickDrawer(vi.fn(), vi.fn());
    expect(drawer.isVariableMasked('v1')).toBe(false);

    drawer.toggleVariableMask('v1');
    expect(drawer.isVariableMasked('v1')).toBe(true);

    drawer.toggleVariableMask('v1');
    expect(drawer.isVariableMasked('v1')).toBe(false);

    drawer.toggleAllMasks();
    expect(drawer.areAllMasked.value).toBe(true);
    expect(drawer.isVariableMasked('v1')).toBe(true);
    expect(drawer.isVariableMasked('v2')).toBe(true);

    drawer.toggleAllMasks();
    expect(drawer.areAllMasked.value).toBe(false);
    expect(drawer.isVariableMasked('v1')).toBe(false);
  });

  it('should copy {{key}} token, switch active environment, and trigger openManager', async () => {
    const { createEnvironment } = useEnvironments();
    const env = createEnvironment('Stage');

    const closeSpy = vi.fn();
    const openManagerSpy = vi.fn();
    const drawer = useEnvironmentQuickDrawer(closeSpy, openManagerSpy);

    drawer.selectEnvironment(env.id);
    expect(drawer.activeEnvironment.value?.id).toBe(env.id);

    await drawer.copyVariableToken('v1', 'baseUrl');
    expect(copyMock).toHaveBeenCalledWith('{{baseUrl}}');
    expect(drawer.copiedVariableId.value).toBe('v1');

    await drawer.copyVariableToken('v2', '   ');
    expect(copyMock).toHaveBeenCalledTimes(1);

    drawer.openManager();
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(openManagerSpy).toHaveBeenCalledTimes(1);

    drawer.close();
    expect(closeSpy).toHaveBeenCalledTimes(2);
  });
});
