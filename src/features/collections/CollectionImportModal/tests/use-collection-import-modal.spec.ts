import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCollectionImportModal } from '../use-collection-import-modal';

describe('useCollectionImportModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should emit close, selectFile, and selectFolder callbacks', () => {
    const closeSpy = vi.fn();
    const selectFileSpy = vi.fn();
    const selectFolderSpy = vi.fn();

    const modal = useCollectionImportModal(
      { isOpen: true },
      closeSpy,
      selectFileSpy,
      selectFolderSpy,
    );

    modal.chooseFile();
    expect(selectFileSpy).toHaveBeenCalledTimes(1);

    modal.chooseFolder();
    expect(selectFolderSpy).toHaveBeenCalledTimes(1);

    modal.close();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it('should handle escape key based on isOpen state', () => {
    const closeSpy = vi.fn();
    const selectFileSpy = vi.fn();
    const selectFolderSpy = vi.fn();

    const openModal = useCollectionImportModal(
      { isOpen: true },
      closeSpy,
      selectFileSpy,
      selectFolderSpy,
    );
    openModal.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(closeSpy).not.toHaveBeenCalled();

    openModal.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(1);

    const closedModal = useCollectionImportModal(
      { isOpen: false },
      closeSpy,
      selectFileSpy,
      selectFolderSpy,
    );
    closedModal.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
