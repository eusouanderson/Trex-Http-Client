import { getCurrentInstance, onBeforeUnmount, onMounted } from 'vue';
import type { CollectionImportModalProps, UseCollectionImportModalReturn } from './interfaces';

const useCollectionImportModal = (
  props: CollectionImportModalProps,
  emitClose: () => void,
  emitSelectFile: () => void,
  emitSelectFolder: () => void,
): UseCollectionImportModalReturn => {
  const close = (): void => {
    emitClose();
  };

  const chooseFile = (): void => {
    emitSelectFile();
  };

  const chooseFolder = (): void => {
    emitSelectFolder();
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!props.isOpen) {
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
    close,
    chooseFile,
    chooseFolder,
    handleKeyDown,
  };
};

export { useCollectionImportModal };
