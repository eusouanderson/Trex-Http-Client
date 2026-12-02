import type { ComputedRef, Ref } from 'vue';
import type { Environment, EnvironmentVariable } from '../interfaces';

interface EnvironmentQuickDrawerProps {
  isOpen: boolean;
}

type EnvironmentQuickDrawerEmits = (e: 'close' | 'openManager') => void;

interface UseEnvironmentQuickDrawerReturn {
  environments: ComputedRef<Environment[]>;
  activeEnvironment: ComputedRef<Environment | null>;
  searchQuery: Ref<string>;
  filteredVariables: ComputedRef<EnvironmentVariable[]>;
  enabledCount: ComputedRef<number>;
  areAllMasked: ComputedRef<boolean>;
  copiedVariableId: Ref<string | null>;
  selectEnvironment: (id: string) => void;
  addVariable: () => void;
  updateVariable: (
    varId: string,
    field: 'key' | 'value' | 'enabled',
    val: string | boolean,
  ) => void;
  removeVariable: (varId: string) => void;
  isVariableMasked: (varId: string) => boolean;
  toggleVariableMask: (varId: string) => void;
  toggleAllMasks: () => void;
  copyVariableToken: (varId: string, key: string) => Promise<void>;
  openManager: () => void;
  close: () => void;
}

export type {
  EnvironmentQuickDrawerProps,
  EnvironmentQuickDrawerEmits,
  UseEnvironmentQuickDrawerReturn,
};
