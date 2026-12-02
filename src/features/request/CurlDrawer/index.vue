<script setup lang="ts">
import { Check, Copy, Eye, EyeOff, Globe, Terminal, WrapText } from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { SideDrawer } from '../../../shared/ui/SideDrawer';
import type { CurlDrawerEmits, CurlDrawerProps } from './interfaces';
import { useCurlDrawer } from './use-curl-drawer';

const props = defineProps<CurlDrawerProps>();
const emit = defineEmits<CurlDrawerEmits>();

defineOptions({ name: 'CurlDrawer' });

const {
  activeTab,
  activeEnvironmentName,
  curlCommand,
  hasSecrets,
  isMultiline,
  maskSecrets,
  isCopied,
  toggleMultiline,
  toggleMaskSecrets,
  copyCurl,
  close,
} = useCurlDrawer(props, () => {
  emit('close');
});
</script>

<template>
  <side-drawer
    :is-open="isOpen"
    title="Código cURL"
    :subtitle="activeTab ? activeTab.name : 'Gerador de comando HTTP'"
    :icon="Terminal"
    width="lg"
    @close="close"
  >
    <div v-if="activeTab" class="p-4 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border/60">
        <div class="flex items-center gap-2 min-w-0">
          <span
            class="px-2 py-0.5 text-[10px] font-black rounded border uppercase tracking-wider shrink-0"
            :class="{
              'bg-dino-500/15 text-dino-300 border-dino-500/30': activeTab.method === 'GET',
              'bg-amber-500/15 text-amber-300 border-amber-500/30': activeTab.method === 'POST',
              'bg-blue-500/15 text-blue-300 border-blue-500/30': activeTab.method === 'PUT',
              'bg-purple-500/15 text-purple-300 border-purple-500/30': activeTab.method === 'PATCH',
              'bg-magma-500/15 text-magma-300 border-magma-500/30': activeTab.method === 'DELETE',
              'bg-surface-card text-fossil-300 border-surface-border':
                activeTab.method === 'HEAD' || activeTab.method === 'OPTIONS',
            }"
          >
            {{ activeTab.method }}
          </span>

          <span class="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md bg-surface-ground border border-surface-border text-fossil-300 truncate">
            <app-icon :icon="Globe" size="xs" class="text-dino-400" />
            <span class="truncate">{{ activeEnvironmentName }}</span>
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="curl-multiline-toggle"
            class="px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors inline-flex items-center gap-1 cursor-pointer"
            :class="
              isMultiline
                ? 'bg-dino-500/15 text-dino-300 border-dino-500/40'
                : 'bg-surface-ground text-fossil-300 border-surface-border hover:text-bone-100'
            "
            @click="toggleMultiline"
          >
            <app-icon :icon="WrapText" size="xs" />
            <span>Multilinha</span>
          </button>

          <button
            type="button"
            data-testid="curl-mask-toggle"
            class="px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors inline-flex items-center gap-1 cursor-pointer"
            :class="
              maskSecrets
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-surface-ground text-fossil-300 border-surface-border hover:text-bone-100'
            "
            @click="toggleMaskSecrets"
          >
            <app-icon :icon="maskSecrets ? EyeOff : Eye" size="xs" />
            <span>{{ maskSecrets ? 'Segredos Ocultos' : 'Ocultar Segredos' }}</span>
          </button>
        </div>
      </div>

      <div class="relative rounded-xl border border-surface-border bg-surface-ground overflow-hidden shadow-inner">
        <div class="flex items-center justify-between px-3 py-2 border-b border-surface-border/70 bg-surface-card/50">
          <span class="text-[10px] font-mono uppercase tracking-wider text-fossil-400">
            Shell / cURL
          </span>

          <button
            type="button"
            data-testid="curl-copy-btn"
            class="px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors inline-flex items-center gap-1 cursor-pointer"
            :class="
              isCopied
                ? 'bg-dino-500/20 text-dino-300 border-dino-500/40'
                : 'bg-surface-panel hover:bg-surface-hover text-bone-200 border-surface-border'
            "
            @click="copyCurl"
          >
            <app-icon :icon="isCopied ? Check : Copy" size="xs" />
            <span>{{ isCopied ? 'Copiado!' : 'Copiar cURL' }}</span>
          </button>
        </div>

        <pre
          data-testid="curl-command-output"
          class="p-4 text-xs font-mono text-bone-100 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed select-text"
        ><code>{{ curlCommand }}</code></pre>
      </div>

      <p
        v-if="hasSecrets && !maskSecrets"
        class="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2"
      >
        Credenciais de autorização detectadas neste comando. Ative "Ocultar Segredos" antes de compartilhar.
      </p>
    </div>

    <div v-else class="flex flex-col items-center justify-center h-full p-8 text-center space-y-3">
      <div class="w-12 h-12 rounded-xl bg-surface-ground border border-surface-border flex items-center justify-center text-fossil-400">
        <app-icon :icon="Terminal" size="xl" />
      </div>
      <h3 class="text-sm font-bold text-bone-100">Nenhuma requisição selecionada</h3>
      <p class="text-xs text-fossil-400 max-w-xs">
        Abra ou selecione uma requisição para visualizar e copiar o comando cURL correspondente.
      </p>
    </div>
  </side-drawer>
</template>
