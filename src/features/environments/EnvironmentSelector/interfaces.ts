import type { ComputedRef, Ref } from 'vue';
import type { Environment } from '../interfaces';

type EnvironmentSelectorEmits = (e: 'openManager') => void;

interface UseEnvironmentSelectorReturn {
  environments: ComputedRef<Environment[]>;
  activeEnvironment: ComputedRef<Environment | null>;
  activeLabel: ComputedRef<string>;
  isOpen: Ref<boolean>;
  containerRef: Ref<HTMLElement | null>;
  setContainerRef: (el: unknown) => void;
  toggleDropdown: () => void;
  closeDropdown: () => void;
  handleSelectEnvironment: (id: string) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
  handleOutsideClick: (event: MouseEvent) => void;
  openManager: () => void;
}

export type { EnvironmentSelectorEmits, UseEnvironmentSelectorReturn };
