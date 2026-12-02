import type { ComputedRef, Ref } from 'vue';
import type { RequestTab } from '../interfaces';

interface CurlDrawerProps {
  isOpen: boolean;
}

type CurlDrawerEmits = (e: 'close') => void;

interface UseCurlDrawerReturn {
  activeTab: ComputedRef<RequestTab | null>;
  activeEnvironmentName: ComputedRef<string>;
  curlCommand: Ref<string>;
  resolvedUrl: Ref<string>;
  hasSecrets: Ref<boolean>;
  isMultiline: Ref<boolean>;
  maskSecrets: Ref<boolean>;
  isCopied: Ref<boolean>;
  toggleMultiline: () => void;
  toggleMaskSecrets: () => void;
  copyCurl: () => Promise<void>;
  refreshCurl: () => Promise<void>;
  close: () => void;
}

export type { CurlDrawerProps, CurlDrawerEmits, UseCurlDrawerReturn };
