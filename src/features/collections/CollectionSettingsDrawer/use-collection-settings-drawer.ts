import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { AuthSummaryService } from '../../../core/security';
import type { AuthConfig, AuthSummary } from '../../../core/security/interfaces';
import { useRequest } from '../../request';
import type { Collection } from '../interfaces';
import { useCollections } from '../use-collections';
import type { UseCollectionSettingsDrawerReturn } from './interfaces';

const targetCollectionIdState = ref<string | null>(null);
const authSummaryService = new AuthSummaryService();

const isCollectionSettingsOpen = computed<boolean>(() => targetCollectionIdState.value !== null);

const settingsCollection = computed<Collection | null>(() => {
  const id = targetCollectionIdState.value;
  if (id === null) {
    return null;
  }
  const { collections } = useCollections();
  return collections.value.find((col) => col.id === id) ?? null;
});

const openCollectionSettings = (collectionId: string): void => {
  targetCollectionIdState.value = collectionId;
};

const closeCollectionSettings = (): void => {
  targetCollectionIdState.value = null;
};

const useCollectionSettingsDrawer = (
  collectionGetter: MaybeRefOrGetter<Collection | null>,
  emitClose: () => void,
): UseCollectionSettingsDrawerReturn => {
  const { updateCollection, applyInheritAuthToItems } = useCollections();
  const { tabs } = useRequest();

  const appliedFeedback = ref<boolean>(false);

  const resolvedCollection = computed<Collection | null>(() => toValue(collectionGetter));

  watch(
    () => resolvedCollection.value?.id,
    () => {
      appliedFeedback.value = false;
    },
  );

  const collectionName = computed<string>(() => resolvedCollection.value?.name ?? '');
  const collectionDescription = computed<string>(
    () => resolvedCollection.value?.description ?? '',
  );
  const collectionAuth = computed<AuthConfig>(
    () => resolvedCollection.value?.auth ?? { type: 'none' },
  );
  const authSummary = computed<AuthSummary>(() =>
    authSummaryService.summarize(collectionAuth.value),
  );

  const requestItems = computed(() =>
    (resolvedCollection.value?.items ?? []).filter((item) => item.type === 'request'),
  );

  const requestCount = computed<number>(() => requestItems.value.length);

  const inheritingRequestsCount = computed<number>(
    () =>
      requestItems.value.filter(
        (item) => !item.auth || item.auth.type === 'inherit',
      ).length,
  );

  const overriddenRequestsCount = computed<number>(
    () => requestCount.value - inheritingRequestsCount.value,
  );

  const updateName = (name: string): void => {
    const col = resolvedCollection.value;
    if (!col) {
      return;
    }
    updateCollection(col.id, { name });
  };

  const updateDescription = (description: string): void => {
    const col = resolvedCollection.value;
    if (!col) {
      return;
    }
    updateCollection(col.id, { description });
  };

  const updateAuth = (auth: AuthConfig): void => {
    const col = resolvedCollection.value;
    if (!col) {
      return;
    }
    appliedFeedback.value = false;
    updateCollection(col.id, { auth });
  };

  const applyInheritToAllRequests = (): void => {
    const col = resolvedCollection.value;
    if (!col) {
      return;
    }
    applyInheritAuthToItems(col.id);
    const itemIds = new Set(col.items.map((item) => item.id));
    for (const tab of tabs.value) {
      if (tab.collectionId === col.id || itemIds.has(tab.id)) {
        tab.auth = { type: 'inherit' };
      }
    }
    appliedFeedback.value = true;
  };

  const close = (): void => {
    appliedFeedback.value = false;
    emitClose();
  };

  return {
    collectionName,
    collectionDescription,
    collectionAuth,
    authSummary,
    requestCount,
    inheritingRequestsCount,
    overriddenRequestsCount,
    appliedFeedback,
    updateName,
    updateDescription,
    updateAuth,
    applyInheritToAllRequests,
    close,
  };
};

export {
  useCollectionSettingsDrawer,
  isCollectionSettingsOpen,
  settingsCollection,
  openCollectionSettings,
  closeCollectionSettings,
};
