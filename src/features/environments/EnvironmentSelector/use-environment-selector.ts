import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { useEnvironments } from '../use-environments';
import type { UseEnvironmentSelectorReturn } from './interfaces';

const useEnvironmentSelector = (
  emitOpenManager: () => void,
): UseEnvironmentSelectorReturn => {
  const { environments, activeEnvironment, setActiveEnvironment } = useEnvironments();
  const isOpen = ref<boolean>(false);
  const containerRef = ref<HTMLElement | null>(null);

  const activeLabel = computed<string>(() => {
    return activeEnvironment.value?.name ?? 'Sem Ambiente';
  });

  const setContainerRef = (el: unknown): void => {
    containerRef.value = el as HTMLElement | null;
  };

  const toggleDropdown = (): void => {
    isOpen.value = !isOpen.value;
  };

  const closeDropdown = (): void => {
    isOpen.value = false;
  };

  const handleSelectEnvironment = (id: string): void => {
    if (id === 'manage') {
      closeDropdown();
      emitOpenManager();
      return;
    }
    setActiveEnvironment(id === 'none' ? null : id);
    closeDropdown();
  };

  const openManager = (): void => {
    closeDropdown();
    emitOpenManager();
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!isOpen.value) {
      return;
    }
    if (event.key === 'Escape') {
      closeDropdown();
    }
  };

  const handleOutsideClick = (event: MouseEvent): void => {
    if (!isOpen.value) {
      return;
    }
    const target = event.target as Node | null;
    if (containerRef.value !== null && target !== null && containerRef.value.contains(target)) {
      return;
    }
    closeDropdown();
  };

  if (getCurrentInstance()) {
    onMounted(() => {
      window.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleOutsideClick);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    });
  }

  return {
    environments,
    activeEnvironment,
    activeLabel,
    isOpen,
    containerRef,
    setContainerRef,
    toggleDropdown,
    closeDropdown,
    handleSelectEnvironment,
    handleKeyDown,
    handleOutsideClick,
    openManager,
  };
};

export { useEnvironmentSelector };
