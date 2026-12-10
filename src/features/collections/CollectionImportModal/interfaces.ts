type CollectionImportModalEmits = (e: 'close' | 'selectFile' | 'selectFolder') => void;

interface CollectionImportModalProps {
  isOpen: boolean;
}

interface UseCollectionImportModalReturn {
  close: () => void;
  chooseFile: () => void;
  chooseFolder: () => void;
  handleKeyDown: (event: KeyboardEvent) => void;
}

export type {
  CollectionImportModalEmits,
  CollectionImportModalProps,
  UseCollectionImportModalReturn,
};
