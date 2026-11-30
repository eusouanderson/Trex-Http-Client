import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useEnvironments } from '../../use-environments';
import { useEnvironmentManager } from '../use-environment-manager';

describe('useEnvironmentManager', () => {
  beforeEach(() => {
    localStorage.clear();
    const { environments, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    environments.value.forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);
  });

  it('should create environment with default name and select it without prompt', () => {
    let closed = false;
    const manager = useEnvironmentManager(() => {
      closed = true;
    });

    manager.handleCreateEnvironment();

    expect(manager.environments.value.length).toBe(1);
    expect(manager.selectedEnvironment.value).not.toBeNull();
    expect(manager.selectedEnvironment.value?.name).toBe('Ambiente 1');
    expect(closed).toBe(false);
  });

  it('should add, update and remove variables from selected environment', () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();

    manager.addVariable();
    expect(manager.selectedEnvironment.value?.variables.length).toBe(1);

    const varId = manager.selectedEnvironment.value?.variables[0]?.id ?? '';
    expect(varId.length).toBeGreaterThan(0);

    manager.updateVariable(varId, 'key', 'baseUrl');
    manager.updateVariable(varId, 'value', 'https://api.dinossauro.dev');

    const updatedVar = manager.selectedEnvironment.value?.variables[0];
    expect(updatedVar?.key).toBe('baseUrl');
    expect(updatedVar?.value).toBe('https://api.dinossauro.dev');

    manager.removeVariable(varId);
    expect(manager.selectedEnvironment.value?.variables.length).toBe(0);
  });

  it('should allow setting the selected environment as active', () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();

    const envId = manager.selectedEnvironment.value?.id ?? '';
    manager.setAsActiveEnvironment(envId);

    expect(manager.activeEnvironment.value?.id).toBe(envId);
  });

  it('should toggle variable visibility for masked values', () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();
    manager.addVariable();

    const varId = manager.selectedEnvironment.value?.variables[0]?.id ?? '';

    expect(manager.isVariableVisible(varId)).toBe(false);

    manager.toggleVariableVisibility(varId);
    expect(manager.isVariableVisible(varId)).toBe(true);

    manager.toggleVariableVisibility(varId);
    expect(manager.isVariableVisible(varId)).toBe(false);
  });

  it('should select environment and update environment name', () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();
    const envId = manager.selectedEnvironment.value?.id ?? '';

    manager.selectEnvironment(envId);
    expect(manager.selectedEnvironment.value?.id).toBe(envId);

    manager.updateEnvironmentName('Ambiente Produção');
    expect(manager.selectedEnvironment.value?.name).toBe('Ambiente Produção');

    manager.updateEnvironmentName('   ');
    expect(manager.selectedEnvironment.value?.name).toBe('Ambiente Produção');
  });

  it('should handle deletion of active environment and empty fallback', () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();
    manager.handleCreateEnvironment();

    expect(manager.environments.value.length).toBe(2);
    const firstId = manager.environments.value[0]?.id ?? '';
    const secondId = manager.environments.value[1]?.id ?? '';

    manager.selectEnvironment(secondId);
    manager.handleDeleteEnvironment(secondId);
    expect(manager.selectedEnvironment.value?.id).toBe(firstId);

    manager.handleDeleteEnvironment(firstId);
    expect(manager.selectedEnvironment.value).toBeNull();
  });

  it('should handle variable operations gracefully when no environment is selected or variable not found', () => {
    let closed = false;
    const manager = useEnvironmentManager(() => {
      closed = true;
    });

    manager.addVariable();
    manager.removeVariable('non-existent');
    manager.updateVariable('non-existent', 'key', 'test');
    manager.updateEnvironmentName('Test');

    manager.handleCreateEnvironment();
    manager.addVariable();
    manager.updateVariable('var-invalido', 'key', 'val');

    manager.close();
    expect(closed).toBe(true);
  });

  it('should fallback to first environment if active environment is null', () => {
    const { createEnvironment, setActiveEnvironment } = useEnvironments();
    const created = createEnvironment('Ambiente Standalone');
    setActiveEnvironment(null);

    const manager = useEnvironmentManager(vi.fn());
    expect(manager.selectedEnvironment.value?.id).toBe(created.id);
  });

  it('should initialize selectedEnvironment with activeEnvironment id when present', () => {
    const { createEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Ambiente Ativo Inicial');
    setActiveEnvironment(env.id);

    const manager = useEnvironmentManager(vi.fn());
    expect(manager.selectedEnvironment.value?.id).toBe(env.id);
  });

  it('should import environment from JSON, select it, and alert on invalid JSON', () => {
    const manager = useEnvironmentManager(vi.fn());
    const postmanJson = JSON.stringify({
      name: 'Imported Local',
      values: [{ key: 'baseUrl', value: 'https://parceiro.localhost', enabled: true }],
      _postman_variable_scope: 'environment',
    });

    const imported = manager.importEnvironmentFromJson(postmanJson);
    expect(imported).not.toBeNull();
    expect(manager.selectedEnvironment.value?.id).toBe(imported?.id);
    expect(manager.selectedEnvironment.value?.variables).toHaveLength(1);

    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    const failed = manager.importEnvironmentFromJson('invalid-json');
    expect(failed).toBeNull();
    expect(alertSpy).toHaveBeenCalledWith(
      'Erro ao importar ambiente. Certifique-se de que o arquivo é um environment válido do Trex ou do Postman.',
    );
    alertSpy.mockRestore();
  });

  it('should handle importing multiple files and ignore empty file lists', async () => {
    const manager = useEnvironmentManager(vi.fn());
    manager.handleFilesImport(null);

    const file1 = new File(
      [JSON.stringify({ name: 'Env File 1', values: [{ key: 'a', value: '1', enabled: true }] })],
      'env1.postman_environment.json',
      { type: 'application/json' },
    );
    const file2 = new File(
      [JSON.stringify({ name: 'Env File 2', variables: [{ key: 'b', value: '2', enabled: true }] })],
      'env2.trex_environment.json',
      { type: 'application/json' },
    );

    const mockFileList = {
      0: file1,
      1: file2,
      length: 2,
      item: (index: number): File | null => (index === 0 ? file1 : index === 1 ? file2 : null),
      [Symbol.iterator]: function* () {
        yield file1;
        yield file2;
      },
    } as unknown as FileList;

    manager.handleFilesImport(mockFileList);
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(manager.environments.value.some((e) => e.name === 'Env File 1')).toBe(true);
    expect(manager.environments.value.some((e) => e.name === 'Env File 2')).toBe(true);
  });

  it('should export environment as JSON file and handle missing or failing export', () => {
    const createObjectURLMock = vi.fn().mockReturnValue('blob:env-url');
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = vi.fn();
    const linkClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    const manager = useEnvironmentManager(vi.fn());
    manager.handleCreateEnvironment();
    const envId = manager.selectedEnvironment.value?.id ?? '';

    manager.handleExportEnvironment(envId);
    expect(createObjectURLMock).toHaveBeenCalled();
    expect(linkClickSpy).toHaveBeenCalled();

    manager.handleExportEnvironment('non-existent-id');

    const failSpy = vi.spyOn(window.URL, 'createObjectURL').mockImplementationOnce(() => {
      throw new Error('Export failed');
    });
    manager.handleExportEnvironment(envId);
    failSpy.mockRestore();
    linkClickSpy.mockRestore();
  });
});
