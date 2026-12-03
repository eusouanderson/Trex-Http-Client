import { computed, ref, type ComputedRef } from 'vue';
import type { HttpMethod } from '../../../core/http/interfaces';
import { AuthSummaryService } from '../../../core/security';
import type { AuthConfig } from '../../../core/security/interfaces';
import { openCollectionSettings, useCollections } from '../../collections';
import type { Collection } from '../../collections/interfaces';
import type { BodyType } from '../interfaces';
import { useRequest } from '../use-request';
import type { RequestTabCategory } from './interfaces';

const activeCategoryState = ref<RequestTabCategory>('params');
const authSummaryService = new AuthSummaryService();

interface UseRequestBuilderReturn {
  logoSrc: string;
  activeCategory: typeof activeCategoryState;
  activeTab: ReturnType<typeof useRequest>['activeTab'];
  inheritedAuth: ComputedRef<AuthConfig | null>;
  inheritedCollectionName: ComputedRef<string | null>;
  hasEffectiveAuth: ComputedRef<boolean>;
  isLoading: ReturnType<typeof useRequest>['isLoading'];
  validationIssues: ReturnType<typeof useRequest>['validationIssues'];
  hasUrlError: ComputedRef<boolean>;
  openParentCollectionAuth: () => void;
  clearValidationIssues: () => void;
  setCategory: (cat: RequestTabCategory) => void;
  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setBody: (body: string) => void;
  setBodyType: (type: BodyType) => void;
  setAuth: (auth: AuthConfig) => void;
  setTestScript: (script: string) => void;
  formatJsonBody: () => void;
  addParam: () => void;
  removeParam: (id: string) => void;
  addHeader: () => void;
  removeHeader: (id: string) => void;
  send: (timeoutMs?: number) => Promise<void>;
  createNewTab: () => void;
}

const useRequestBuilder = (onSent?: () => void): UseRequestBuilderReturn => {
  const logoSrc = `${import.meta.env.BASE_URL}logos/Trex.png`;

  const {
    activeTab,
    isLoading,
    validationIssues,
    clearValidationIssues,
    createTab,
    updateActiveTab,
    addParam,
    removeParam,
    addHeader,
    removeHeader,
    sendRequest,
  } = useRequest();
  const { collections } = useCollections();

  const parentCollection = computed<Collection | null>(() => {
    const colId = activeTab.value?.collectionId;
    if (typeof colId !== 'string' || colId.length === 0) {
      return null;
    }
    return collections.value.find((c) => c.id === colId) ?? null;
  });

  const inheritedAuth = computed<AuthConfig | null>(() => {
    return parentCollection.value?.auth ?? null;
  });

  const inheritedCollectionName = computed<string | null>(() => {
    return parentCollection.value?.name ?? null;
  });

  const hasEffectiveAuth = computed<boolean>(() => {
    const auth = activeTab.value?.auth;
    if (!auth || auth.type === 'none') {
      return false;
    }
    if (auth.type === 'inherit') {
      return authSummaryService.summarize(inheritedAuth.value).isConfigured;
    }
    return true;
  });

  const hasUrlError = computed<boolean>(() => {
    return validationIssues.value.some((issue) => issue.category === 'url' || issue.field === 'url');
  });

  const setCategory = (cat: RequestTabCategory): void => {
    activeCategoryState.value = cat;
  };

  const setMethod = (method: HttpMethod): void => {
    updateActiveTab({ method });
  };

  const setUrl = (url: string): void => {
    updateActiveTab({ url });
  };

  const setBody = (body: string): void => {
    updateActiveTab({ body });
  };

  const setBodyType = (bodyType: BodyType): void => {
    updateActiveTab({ bodyType });
  };

  const setAuth = (auth: AuthConfig): void => {
    updateActiveTab({ auth });
  };

  const setTestScript = (testScript: string): void => {
    updateActiveTab({ testScript });
  };

  const formatJsonBody = (): void => {
    if (!activeTab.value) {
      return;
    }
    try {
      const parsed: unknown = JSON.parse(activeTab.value.body);
      const formatted = JSON.stringify(parsed, null, 2);
      updateActiveTab({ body: formatted });
    } catch {
      return;
    }
  };

  const send = async (timeoutMs?: number): Promise<void> => {
    await sendRequest(timeoutMs);
    if (onSent !== undefined) {
      onSent();
    }
  };

  const createNewTab = (): void => {
    createTab();
  };

  const openParentCollectionAuth = (): void => {
    if (parentCollection.value) {
      openCollectionSettings(parentCollection.value.id);
    }
  };

  return {
    logoSrc,
    activeCategory: activeCategoryState,
    activeTab,
    inheritedAuth,
    inheritedCollectionName,
    hasEffectiveAuth,
    isLoading,
    validationIssues,
    hasUrlError,
    openParentCollectionAuth,
    clearValidationIssues,
    setCategory,
    setMethod,
    setUrl,
    setBody,
    setBodyType,
    setAuth,
    setTestScript,
    formatJsonBody,
    addParam,
    removeParam,
    addHeader,
    removeHeader,
    send,
    createNewTab,
  };
};

export { useRequestBuilder };
