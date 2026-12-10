import { computed, getCurrentInstance, onBeforeUnmount, onMounted } from 'vue';
import type { SideDrawerProps, SideDrawerWidth, UseSideDrawerReturn } from './interfaces';

const WIDTH_CLASS_MAP: Record<SideDrawerWidth, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
};

const useSideDrawer = (
  props: SideDrawerProps,
  emitClose: () => void,
): UseSideDrawerReturn => {
  const panelWidthClass = computed<string>(() => {
    return WIDTH_CLASS_MAP[props.width ?? 'md'];
  });

  const backdropClass = computed<string>(() => {
    return props.transparentBackdrop === true
      ? 'bg-transparent'
      : 'bg-black/55 backdrop-blur-sm';
  });

  const close = (): void => {
    emitClose();
  };

  const handleBackdropClick = (): void => {
    emitClose();
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!props.isOpen || props.closeOnEscape === false) {
      return;
    }
    if (event.key === 'Escape') {
      emitClose();
    }
  };

  if (getCurrentInstance()) {
    onMounted(() => {
      window.addEventListener('keydown', handleKeyDown);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('keydown', handleKeyDown);
    });
  }

  return {
    panelWidthClass,
    backdropClass,
    close,
    handleBackdropClick,
    handleKeyDown,
  };
};

export { useSideDrawer };
