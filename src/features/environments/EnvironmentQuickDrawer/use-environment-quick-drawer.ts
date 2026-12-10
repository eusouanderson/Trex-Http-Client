import { computed, ref } from 'vue';
import { useClipboard } from '@vueuse/core';
import { generateId } from '../environment.entity';
import type { Environment, EnvironmentVariable } from '../interfaces';
import { useEnvironments } from '../use-environments';
import type { UseEnvironmentQuickDrawerReturn } from './interfaces';

const useEnvironmentQuickDrawer = (
  emitClose: () => void,
  emitOpenManager: () => void,
): UseEnvironmentQuickDrawerReturn => {
  const {
    environments,
    activeEnvironment,
    setActiveEnvironment,
    updateEnvironment,
  } = useEnvironments();

  const searchQuery = ref<string>('');
  const maskedVariableIds = ref<string[]>([]);
  const copiedVariableId = ref<string | null>(null);
  const { copy } = useClipboard();

  const filteredVariables = computed<EnvironmentVariable[]>(() => {
    const env = activeEnvironment.value;
    if (env === null) {
      return [];
    }
    const q = searchQuery.value.trim().toLowerCase();
    if (q.length === 0) {
      return env.variables;
    }
    return env.variables.filter(
      (v) =>
        v.key.toLowerCase().includes(q) ||
        v.value.toLowerCase().includes(q),
    );
  });

  const enabledCount = computed<number>(() => {
    const env = activeEnvironment.value;
    if (env === null) {
      return 0;
    }
    return env.variables.filter((v) => v.enabled).length;
  });

  const areAllMasked = computed<boolean>(() => {
    const env = activeEnvironment.value;
    if (env === null || env.variables.length === 0) {
      return false;
    }
    return env.variables.every((v) => maskedVariableIds.value.includes(v.id));
  });

  const selectEnvironment = (id: string): void => {
    setActiveEnvironment(id);
  };

  const addVariable = (): void => {
    const env = activeEnvironment.value;
    if (env === null) {
      return;
    }
    const clone: Environment = {
      ...env,
      variables: [
        ...env.variables,
        {
          id: generateId(),
          key: '',
          value: '',
          enabled: true,
        },
      ],
    };
    updateEnvironment(clone);
  };

  const updateVariable = (
    varId: string,
    field: 'key' | 'value' | 'enabled',
    val: string | boolean,
  ): void => {
    const env = activeEnvironment.value;
    if (env === null) {
      return;
    }
    const index = env.variables.findIndex((v) => v.id === varId);
    if (index < 0) {
      return;
    }
    const updatedVariables = [...env.variables];
    updatedVariables[index] = Object.assign({}, updatedVariables[index], { [field]: val });
    updateEnvironment({
      ...env,
      variables: updatedVariables,
    });
  };

  const removeVariable = (varId: string): void => {
    const env = activeEnvironment.value;
    if (env === null) {
      return;
    }
    updateEnvironment({
      ...env,
      variables: env.variables.filter((v) => v.id !== varId),
    });
    maskedVariableIds.value = maskedVariableIds.value.filter((id) => id !== varId);
  };

  const isVariableMasked = (varId: string): boolean => {
    return maskedVariableIds.value.includes(varId);
  };

  const toggleVariableMask = (varId: string): void => {
    if (maskedVariableIds.value.includes(varId)) {
      maskedVariableIds.value = maskedVariableIds.value.filter((id) => id !== varId);
    } else {
      maskedVariableIds.value = [...maskedVariableIds.value, varId];
    }
  };

  const toggleAllMasks = (): void => {
    const env = activeEnvironment.value;
    if (env === null) {
      return;
    }
    if (areAllMasked.value) {
      maskedVariableIds.value = [];
    } else {
      maskedVariableIds.value = env.variables.map((v) => v.id);
    }
  };

  const copyVariableToken = async (varId: string, key: string): Promise<void> => {
    const trimmed = key.trim();
    if (trimmed.length === 0) {
      return;
    }
    await copy(`{{${trimmed}}}`);
    copiedVariableId.value = varId;
  };

  const openManager = (): void => {
    emitClose();
    emitOpenManager();
  };

  return {
    environments,
    activeEnvironment,
    searchQuery,
    filteredVariables,
    enabledCount,
    areAllMasked,
    copiedVariableId,
    selectEnvironment,
    addVariable,
    updateVariable,
    removeVariable,
    isVariableMasked,
    toggleVariableMask,
    toggleAllMasks,
    copyVariableToken,
    openManager,
    close: emitClose,
  };
};

export { useEnvironmentQuickDrawer };
