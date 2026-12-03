import type { ComputedRef, Ref } from 'vue';
import type { AuthConfig, AuthSummary } from '../../../core/security/interfaces';
import type { Collection } from '../interfaces';

interface CollectionSettingsDrawerProps {
  isOpen: boolean;
  collection: Collection | null;
}

type CollectionSettingsDrawerEmits = (e: 'close') => void;

interface UseCollectionSettingsDrawerReturn {
  collectionName: ComputedRef<string>;
  collectionDescription: ComputedRef<string>;
  collectionAuth: ComputedRef<AuthConfig>;
  authSummary: ComputedRef<AuthSummary>;
  requestCount: ComputedRef<number>;
  inheritingRequestsCount: ComputedRef<number>;
  overriddenRequestsCount: ComputedRef<number>;
  appliedFeedback: Ref<boolean>;
  updateName: (name: string) => void;
  updateDescription: (description: string) => void;
  updateAuth: (auth: AuthConfig) => void;
  applyInheritToAllRequests: () => void;
  close: () => void;
}

export type {
  CollectionSettingsDrawerProps,
  CollectionSettingsDrawerEmits,
  UseCollectionSettingsDrawerReturn,
};
