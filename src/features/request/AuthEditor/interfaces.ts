import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue';
import type {
  ApiKeyPlacement,
  AuthConfig,
  AuthSummary,
  AuthType,
  CustomAuthConfig,
  OAuth2Config,
} from '../../../core/security/interfaces';

interface AuthEditorProps {
  modelValue?: AuthConfig;
  inheritedAuth?: AuthConfig | null;
  allowInherit?: boolean;
  inheritedCollectionName?: string | null;
}

type AuthEditorUpdateEmit = (e: 'update:modelValue', value: AuthConfig) => void;

interface AuthEditorEmits {
  (e: 'update:modelValue', value: AuthConfig): void;
  (e: 'openCollectionAuth'): void;
}

interface AuthEditorOptions {
  allowInherit?: MaybeRefOrGetter<boolean | undefined>;
  inheritedCollectionName?: MaybeRefOrGetter<string | null | undefined>;
  onOpenCollectionAuth?: () => void;
}

interface AuthTypeOption {
  type: AuthType;
  label: string;
  description: string;
}

interface UseAuthEditorReturn {
  authTypeOptions: AuthTypeOption[];
  availableAuthTypeOptions: ComputedRef<AuthTypeOption[]>;
  currentAuth: Ref<AuthConfig>;
  authType: ComputedRef<AuthType>;
  isSecretVisible: Ref<boolean>;
  inheritedAuth?: AuthConfig | null;
  inheritedAuthSummary: ComputedRef<AuthSummary>;
  hasInheritedAuth: ComputedRef<boolean>;
  inheritedCollectionName: ComputedRef<string | null>;
  canOpenCollectionAuth: ComputedRef<boolean>;
  toggleSecretVisibility: () => void;
  openCollectionAuth: () => void;
  setAuthType: (type: AuthType) => void;
  updateBearerToken: (token: string, prefix?: string) => void;
  updateBasicAuth: (username: string, password: string) => void;
  updateApiKeyAuth: (key: string, value: string, addTo: ApiKeyPlacement) => void;
  updateOAuth2: (patch: Partial<OAuth2Config>) => void;
  updateCustom: (patch: Partial<CustomAuthConfig>) => void;
}

export type {
  AuthEditorProps,
  AuthEditorEmits,
  AuthEditorUpdateEmit,
  AuthEditorOptions,
  AuthTypeOption,
  UseAuthEditorReturn,
};

