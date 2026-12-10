import { computed, ref, watch } from 'vue';
import { useClipboard } from '@vueuse/core';
import { createDefaultAuthRegistry } from '../../../core/security';
import { VariableResolverService } from '../../../core/variables';
import { useCollections } from '../../collections';
import { useEnvironments } from '../../environments';
import { CurlGeneratorService } from '../curl-generator.service';
import { RequestPreparationService } from '../request-preparation.service';
import { useRequest } from '../use-request';
import type { CurlDrawerProps, UseCurlDrawerReturn } from './interfaces';

const authRegistry = createDefaultAuthRegistry();
const variableResolver = new VariableResolverService();
const requestPreparation = new RequestPreparationService(authRegistry, variableResolver);
const curlGenerator = new CurlGeneratorService(requestPreparation);

const useCurlDrawer = (
  props: CurlDrawerProps,
  emitClose: () => void,
): UseCurlDrawerReturn => {
  const { activeTab } = useRequest();
  const { activeEnvironment } = useEnvironments();
  const { collections } = useCollections();

  const curlCommand = ref<string>('');
  const resolvedUrl = ref<string>('');
  const hasSecrets = ref<boolean>(false);
  const isMultiline = ref<boolean>(true);
  const maskSecrets = ref<boolean>(false);

  const activeEnvironmentName = computed<string>(() => {
    return activeEnvironment.value?.name ?? 'Sem Ambiente';
  });

  const { copy, copied: isCopied } = useClipboard({ source: curlCommand });

  const refreshCurl = async (): Promise<void> => {
    const tab = activeTab.value;
    if (tab === null) {
      curlCommand.value = '';
      resolvedUrl.value = '';
      hasSecrets.value = false;
      return;
    }

    const parentCollection =
      tab.collectionId !== undefined && tab.collectionId.length > 0
        ? collections.value.find((c) => c.id === tab.collectionId) ?? null
        : null;

    const result = await curlGenerator.generate(
      tab,
      {
        environment: activeEnvironment.value,
        collection: parentCollection,
      },
      {
        multiline: isMultiline.value,
        maskSecrets: maskSecrets.value,
      },
    );

    curlCommand.value = result.command;
    resolvedUrl.value = result.resolvedUrl;
    hasSecrets.value = result.hasSecrets;
  };

  watch(
    [() => props.isOpen, activeTab, activeEnvironment, collections, isMultiline, maskSecrets],
    () => {
      if (props.isOpen) {
        void refreshCurl();
      }
    },
    { immediate: true, deep: true },
  );

  const toggleMultiline = (): void => {
    isMultiline.value = !isMultiline.value;
  };

  const toggleMaskSecrets = (): void => {
    maskSecrets.value = !maskSecrets.value;
  };

  const copyCurl = async (): Promise<void> => {
    await copy(curlCommand.value);
  };

  const close = (): void => {
    emitClose();
  };

  return {
    activeTab,
    activeEnvironmentName,
    curlCommand,
    resolvedUrl,
    hasSecrets,
    isMultiline,
    maskSecrets,
    isCopied,
    toggleMultiline,
    toggleMaskSecrets,
    copyCurl,
    refreshCurl,
    close,
  };
};

export { useCurlDrawer };
