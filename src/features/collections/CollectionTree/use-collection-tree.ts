import type { ComponentPublicInstance, ComputedRef, Ref } from 'vue';
import { computed, ref, watch } from 'vue';
import { Copy, Download, Eraser, Pencil, Plus, Rocket, ShieldCheck, Trash2 } from 'lucide-vue-next';
import { AuthSummaryService } from '../../../core/security';
import { useRequest } from '../../request';
import type { Collection, CollectionImportMode, CollectionItem } from '../interfaces';
import { CollectionImportService } from '../collection-import.service';
import {
  closeCollectionSettings,
  isCollectionSettingsOpen,
  openCollectionSettings,
  settingsCollection,
} from '../CollectionSettingsDrawer';
import { useCollections } from '../use-collections';
import { useEnvironments } from '../../environments/use-environments';
import type { ContextMenuItem } from '../../../shared/ui/ContextMenu';

const authSummaryService = new AuthSummaryService();

const expandedSet = ref<Set<string>>(new Set(['col-default-trex']));
const searchQueryState = ref<string>('');
const editingItemIdState = ref<string | null>(null);
const editingItemNameState = ref<string>('');
const editingCollectionIdState = ref<string | null>(null);
const editingCollectionNameState = ref<string>('');

interface UseCollectionTreeReturn {
  searchQuery: typeof searchQueryState;
  collections: ReturnType<typeof useCollections>['collections'];
  selectedItemId: ReturnType<typeof useCollections>['selectedItemId'];
  editingItemId: typeof editingItemIdState;
  editingItemName: typeof editingItemNameState;
  editingCollectionId: typeof editingCollectionIdState;
  editingCollectionName: typeof editingCollectionNameState;
  filteredCollections: ComputedRef<Collection[]>;
  isExpanded: (colId: string) => boolean;
  toggleExpand: (colId: string) => void;
  addNewRequest: (colId: string, name?: string) => CollectionItem;
  addNewCollection: (name?: string) => void;
  deleteCol: (colId: string) => void;
  deleteItm: (colId: string, itemId: string) => void;
  select: (item: CollectionItem) => void;
  startRenaming: (item: CollectionItem) => void;
  saveRename: (colId: string, itemId: string) => void;
  cancelRename: () => void;
  startRenamingCollection: (collection: Collection) => void;
  saveRenameCollection: (collectionId: string) => void;
  cancelRenameCollection: () => void;
  importCollection: (jsonString: string) => void;
  importPostmanCollection: (jsonString: string) => void;
  setFileInputRef: (element: Element | ComponentPublicInstance | null) => void;
  setFolderInputRef: (element: Element | ComponentPublicInstance | null) => void;
  isImportModalOpen: Ref<boolean>;
  importFeedback: Ref<string | null>;
  openImportModal: () => void;
  closeImportModal: () => void;
  clearImportFeedback: () => void;
  triggerFileInput: () => void;
  triggerFolderInput: () => void;
  handleFileInputChange: (event: Event) => Promise<void>;
  handleFolderInputChange: (event: Event) => Promise<void>;
  handleFilesImport: (
    files: FileList | File[] | null,
    mode?: CollectionImportMode,
  ) => Promise<void>;
  isDraggableDisabled: ComputedRef<boolean>;
  handleReorderCollections: (newCollections: Collection[]) => void;
  handleReorderItems: (colId: string, newItems: CollectionItem[]) => void;
  isContextMenuOpen: Ref<boolean>;
  contextMenuPos: Ref<{ x: number; y: number }>;
  contextMenuCollection: Ref<Collection | null>;
  contextMenuItems: ComputedRef<ContextMenuItem[]>;
  openCollectionContextMenu: (event: MouseEvent, collection: Collection) => void;
  closeContextMenu: () => void;
  isRunnerModalOpen: Ref<boolean>;
  runnerModalCollection: Ref<Collection | null>;
  openRunnerModal: (collection: Collection) => void;
  closeRunnerModal: () => void;
  isCollectionSettingsOpen: ComputedRef<boolean>;
  settingsCollection: ComputedRef<Collection | null>;
  openCollectionSettings: (collectionId: string) => void;
  closeCollectionSettings: () => void;
  hasCollectionAuth: (collection: Collection) => boolean;
  duplicateCol: (collectionId: string) => void;
  clearStatusesCol: (collectionId: string) => void;
  exportCol: (collectionId: string) => void;
}

const useCollectionTree = (
  onSelectItem?: (item: CollectionItem) => void,
): UseCollectionTreeReturn => {
  const {
    collections,
    selectedItemId,
    addItem,
    updateItem,
    createCollection,
    updateCollection,
    deleteCollection,
    deleteItem,
    reorderItems,
    reorderCollections,
    duplicateCollection,
    clearCollectionStatuses,
    exportCollection,
    importCollection: importCollectionDomain,
    selectItem,
  } = useCollections();
  const {
    createEnvironment,
    updateEnvironment,
    importEnvironment,
    activeEnvironment,
    setActiveEnvironment,
  } = useEnvironments();
  const { renameTab, closeTab } = useRequest();

  const collectionImportService = new CollectionImportService({
    importCollection: importCollectionDomain,
    createEnvironment,
    updateEnvironment,
    importEnvironment,
  });

  const fileInputRef = ref<HTMLInputElement | null>(null);
  const folderInputRef = ref<HTMLInputElement | null>(null);
  const isImportModalOpen = ref<boolean>(false);
  const importFeedback = ref<string | null>(null);

  watch(
    selectedItemId,
    (newId) => {
      if (newId === null || newId.length === 0) {
        return;
      }
      const parentCol = collections.value.find((c) =>
        c.items.some((i) => i.id === newId),
      );
      if (parentCol) {
        const nextSet = new Set(expandedSet.value);
        nextSet.add(parentCol.id);
        expandedSet.value = nextSet;
      }
    },
    { immediate: true, flush: 'sync' },
  );

  const isExpanded = (colId: string): boolean => {
    return expandedSet.value.has(colId);
  };

  const toggleExpand = (colId: string): void => {
    const updated = new Set(expandedSet.value);
    if (updated.has(colId)) {
      updated.delete(colId);
    } else {
      updated.add(colId);
    }
    expandedSet.value = updated;
  };

  const filteredCollections = computed<Collection[]>(() => {
    const query = searchQueryState.value.trim().toLowerCase();
    if (query.length === 0) {
      return collections.value;
    }

    return collections.value
      .map((col) => {
        const matchesCol = col.name.toLowerCase().includes(query);
        const matchingItems = col.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.url?.toLowerCase().includes(query) === true,
        );

        if (matchesCol) {
          return col;
        }

        if (matchingItems.length > 0) {
          return {
            ...col,
            items: matchingItems,
          };
        }

        return null;
      })
      .filter((c): c is Collection => c !== null);
  });

  const addNewRequest = (
    colId: string,
    name?: string,
  ): CollectionItem => {
    const item = addItem(colId, {
      name: name ?? 'Nova Requisição',
      type: 'request',
      method: 'GET',
      url: 'https://eusouanderson.github.io/Trex-Http-Client/get',
      auth: { type: 'inherit' },
    });
    const updated = new Set(expandedSet.value);
    updated.add(colId);
    expandedSet.value = updated;
    select(item);
    return item;
  };

  const addNewCollection = (name?: string): void => {
    const col = createCollection(name ?? 'Nova Coleção');
    const updated = new Set(expandedSet.value);
    updated.add(col.id);
    expandedSet.value = updated;
  };

  const deleteCol = (colId: string): void => {
    const target = collections.value.find((c) => c.id === colId);
    if (target) {
      target.items.forEach((item) => {
        closeTab(item.id);
      });
    }
    deleteCollection(colId);
  };

  const deleteItm = (colId: string, itemId: string): void => {
    closeTab(itemId);
    deleteItem(colId, itemId);
  };

  const select = (item: CollectionItem): void => {
    selectItem(item.id);
    const parentCol = collections.value.find((c) =>
      c.items.some((i) => i.id === item.id),
    );
    if (parentCol) {
      const nextSet = new Set(expandedSet.value);
      nextSet.add(parentCol.id);
      expandedSet.value = nextSet;
    }
    if (onSelectItem !== undefined) {
      onSelectItem(item);
    }
  };

  const startRenaming = (item: CollectionItem): void => {
    editingItemIdState.value = item.id;
    editingItemNameState.value = item.name;
  };

  const saveRename = (colId: string, itemId: string): void => {
    if (editingItemIdState.value !== itemId) {
      return;
    }
    const trimmed = editingItemNameState.value.trim();
    if (trimmed.length > 0) {
      updateItem(colId, itemId, { name: trimmed });
      renameTab(itemId, trimmed);
    }
    editingItemIdState.value = null;
    editingItemNameState.value = '';
  };

  const cancelRename = (): void => {
    editingItemIdState.value = null;
    editingItemNameState.value = '';
  };

  const startRenamingCollection = (collection: Collection): void => {
    editingCollectionIdState.value = collection.id;
    editingCollectionNameState.value = collection.name;
  };

  const saveRenameCollection = (collectionId: string): void => {
    if (editingCollectionIdState.value !== collectionId) {
      return;
    }
    const trimmed = editingCollectionNameState.value.trim();
    if (trimmed.length > 0) {
      updateCollection(collectionId, { name: trimmed });
    }
    editingCollectionIdState.value = null;
    editingCollectionNameState.value = '';
  };

  const cancelRenameCollection = (): void => {
    editingCollectionIdState.value = null;
    editingCollectionNameState.value = '';
  };

  const expandImportedCollections = (collectionIds: string[]): void => {
    if (collectionIds.length === 0) {
      return;
    }
    const updated = new Set(expandedSet.value);
    for (const collectionId of collectionIds) {
      updated.add(collectionId);
    }
    expandedSet.value = updated;
  };

  const formatImportFeedback = (
    collectionsCount: number,
    environmentsCount: number,
  ): string | null => {
    const parts: string[] = [];
    if (collectionsCount > 0) {
      parts.push(`${String(collectionsCount)} ${collectionsCount === 1 ? 'coleção' : 'coleções'}`);
    }
    if (environmentsCount > 0) {
      parts.push(`${String(environmentsCount)} ${environmentsCount === 1 ? 'ambiente' : 'ambientes'}`);
    }
    if (parts.length === 0) {
      return null;
    }
    return `Importado: ${parts.join(' e ')}.`;
  };

  const importCollection = (jsonString: string): void => {
    try {
      const outcome = collectionImportService.importJson(jsonString);
      if (outcome.kind === 'collection') {
        expandImportedCollections([outcome.id]);
      }
    } catch {
      window.alert(
        'Erro ao importar arquivo. Certifique-se de que o arquivo é uma collection ou environment válido do Trex ou do Postman.',
      );
    }
  };

  const importPostmanCollection = (jsonString: string): void => {
    importCollection(jsonString);
  };

  const openImportModal = (): void => {
    isImportModalOpen.value = true;
  };

  const closeImportModal = (): void => {
    isImportModalOpen.value = false;
  };

  const clearImportFeedback = (): void => {
    importFeedback.value = null;
  };

  const setFileInputRef = (element: Element | ComponentPublicInstance | null): void => {
    fileInputRef.value = element instanceof HTMLInputElement ? element : null;
  };

  const setFolderInputRef = (element: Element | ComponentPublicInstance | null): void => {
    folderInputRef.value = element instanceof HTMLInputElement ? element : null;
  };

  const triggerFileInput = (): void => {
    closeImportModal();
    fileInputRef.value?.click();
  };

  const triggerFolderInput = (): void => {
    closeImportModal();
    if (folderInputRef.value) {
      folderInputRef.value.webkitdirectory = true;
      folderInputRef.value.click();
    }
  };

  const handleFilesImport = async (
    files: FileList | File[] | null,
    mode: CollectionImportMode = 'file',
  ): Promise<void> => {
    if (files === null || files.length === 0) {
      return;
    }

    const result = await collectionImportService.importFiles(files, mode);
    expandImportedCollections(result.importedCollectionIds);

    const firstImportedEnvId = result.importedEnvironmentIds[0];
    if (firstImportedEnvId !== undefined && activeEnvironment.value === null) {
      setActiveEnvironment(firstImportedEnvId);
    }

    const feedback = formatImportFeedback(
      result.importedCollectionsCount,
      result.importedEnvironmentsCount,
    );

    if (feedback !== null) {
      importFeedback.value = feedback;
      return;
    }

    if (mode === 'folder') {
      window.alert(
        'Nenhuma collection ou environment válido encontrado na pasta selecionada.',
      );
      return;
    }

    window.alert(
      'Erro ao importar arquivo. Certifique-se de que o arquivo é uma collection ou environment válido do Trex ou do Postman.',
    );
  };

  const handleFileInputChange = async (event: Event): Promise<void> => {
    const target = event.target as HTMLInputElement;
    await handleFilesImport(target.files, 'file');
    target.value = '';
  };

  const handleFolderInputChange = async (event: Event): Promise<void> => {
    const target = event.target as HTMLInputElement;
    await handleFilesImport(target.files, 'folder');
    target.value = '';
  };

  const isDraggableDisabled = computed<boolean>(() => {
    return searchQueryState.value.trim().length > 0;
  });

  const handleReorderCollections = (newCollections: Collection[]): void => {
    reorderCollections(newCollections);
  };

  const handleReorderItems = (colId: string, newItems: CollectionItem[]): void => {
    reorderItems(colId, newItems);
  };

  const isContextMenuOpen = ref<boolean>(false);
  const contextMenuPos = ref<{ x: number; y: number }>({ x: 0, y: 0 });
  const contextMenuCollection = ref<Collection | null>(null);

  const isRunnerModalOpen = ref<boolean>(false);
  const runnerModalCollection = ref<Collection | null>(null);

  const openCollectionContextMenu = (
    event: MouseEvent,
    collection: Collection,
  ): void => {
    event.preventDefault();
    event.stopPropagation();
    contextMenuPos.value = { x: event.clientX, y: event.clientY };
    contextMenuCollection.value = collection;
    isContextMenuOpen.value = true;
  };

  const closeContextMenu = (): void => {
    isContextMenuOpen.value = false;
    contextMenuCollection.value = null;
  };

  const openRunnerModal = (collection: Collection): void => {
    runnerModalCollection.value = collection;
    isRunnerModalOpen.value = true;
  };

  const closeRunnerModal = (): void => {
    isRunnerModalOpen.value = false;
    runnerModalCollection.value = null;
  };

  const hasCollectionAuth = (collection: Collection): boolean => {
    return authSummaryService.summarize(collection.auth).isConfigured;
  };

  const duplicateCol = (collectionId: string): void => {
    const duplicated = duplicateCollection(collectionId);
    const updated = new Set(expandedSet.value);
    updated.add(duplicated.id);
    expandedSet.value = updated;
  };

  const clearStatusesCol = (collectionId: string): void => {
    clearCollectionStatuses(collectionId);
  };

  const exportCol = (collectionId: string): void => {
    try {
      const col = collections.value.find((c) => c.id === collectionId);
      if (!col) {
        return;
      }
      const json = exportCollection(collectionId);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const baseName = col.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      link.download = `${baseName}.trex_collection.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      return;
    }
  };

  const contextMenuItems = computed<ContextMenuItem[]>(() => {
    const col = contextMenuCollection.value;
    if (!col) {
      return [];
    }

    return [
      {
        id: 'collection-auth',
        label: 'Autorização / Configurar',
        icon: ShieldCheck,
        action: () => {
          openCollectionSettings(col.id);
        },
      },
      {
        id: 'run-collection',
        label: 'Executar Coleção',
        icon: Rocket,
        action: () => {
          openRunnerModal(col);
        },
      },
      {
        id: 'add-request',
        label: 'Nova Requisição',
        icon: Plus,
        action: () => {
          addNewRequest(col.id);
        },
      },
      {
        id: 'duplicate-collection',
        label: 'Duplicar Coleção',
        icon: Copy,
        action: () => {
          duplicateCol(col.id);
        },
      },
      {
        id: 'rename-collection',
        label: 'Renomear',
        icon: Pencil,
        action: () => {
          startRenamingCollection(col);
        },
      },
      {
        id: 'export-collection',
        label: 'Exportar Coleção',
        icon: Download,
        action: () => {
          exportCol(col.id);
        },
      },
      {
        id: 'clear-statuses',
        label: 'Limpar Status',
        icon: Eraser,
        divider: true,
        action: () => {
          clearStatusesCol(col.id);
        },
      },
      {
        id: 'delete-collection',
        label: 'Excluir Coleção',
        icon: Trash2,
        danger: true,
        divider: true,
        action: () => {
          deleteCol(col.id);
        },
      },
    ];
  });

  return {
    searchQuery: searchQueryState,
    collections,
    selectedItemId,
    editingItemId: editingItemIdState,
    editingItemName: editingItemNameState,
    editingCollectionId: editingCollectionIdState,
    editingCollectionName: editingCollectionNameState,
    filteredCollections,
    isExpanded,
    toggleExpand,
    addNewRequest,
    addNewCollection,
    deleteCol,
    deleteItm,
    select,
    startRenaming,
    saveRename,
    cancelRename,
    startRenamingCollection,
    saveRenameCollection,
    cancelRenameCollection,
    importCollection,
    importPostmanCollection,
    setFileInputRef,
    setFolderInputRef,
    isImportModalOpen,
    importFeedback,
    openImportModal,
    closeImportModal,
    clearImportFeedback,
    triggerFileInput,
    triggerFolderInput,
    handleFileInputChange,
    handleFolderInputChange,
    handleFilesImport,
    isDraggableDisabled,
    handleReorderCollections,
    handleReorderItems,
    isContextMenuOpen,
    contextMenuPos,
    contextMenuCollection,
    contextMenuItems,
    openCollectionContextMenu,
    closeContextMenu,
    isRunnerModalOpen,
    runnerModalCollection,
    openRunnerModal,
    closeRunnerModal,
    isCollectionSettingsOpen,
    settingsCollection,
    openCollectionSettings,
    closeCollectionSettings,
    hasCollectionAuth,
    duplicateCol,
    clearStatusesCol,
    exportCol,
  };
};

export { useCollectionTree };

