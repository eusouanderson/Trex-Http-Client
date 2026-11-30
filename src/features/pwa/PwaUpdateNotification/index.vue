<script setup lang="ts">
import { Loader2, RefreshCw } from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { usePwaUpdateNotification } from './use-pwa-update-notification';

defineOptions({ name: 'PwaUpdateNotification' });

const { shouldShow, isUpdating, applyUpdate, dismissUpdate } = usePwaUpdateNotification();
</script>

<template>
  <transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="transform translate-y-4 opacity-0"
    enter-to-class="transform translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="transform translate-y-0 opacity-100"
    leave-to-class="transform translate-y-4 opacity-0"
  >
    <div
      v-if="shouldShow"
      data-testid="pwa-update-notification"
      role="alert"
      aria-live="polite"
      class="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-80 p-4 bg-surface-panel border border-surface-border rounded-xl shadow-2xl flex flex-col gap-3 font-sans text-bone-100 select-none animate-in fade-in"
    >
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-lg bg-dino-500/10 border border-dino-500/30 flex items-center justify-center shrink-0 text-dino-400 mt-0.5">
          <app-icon :icon="RefreshCw" size="md" />
        </div>

        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-bold text-bone-100 tracking-tight">Nova versão disponível</h4>
          <p class="text-[11px] text-fossil-400 mt-0.5 leading-relaxed">
            Uma atualização do Trex está pronta para ser instalada.
          </p>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 pt-1 border-t border-surface-border/50">
        <button
          type="button"
          data-testid="pwa-update-dismiss-btn"
          class="px-3 py-1.5 text-xs font-medium text-fossil-400 hover:text-bone-100 hover:bg-surface-hover rounded-lg transition-colors cursor-pointer"
          @click="dismissUpdate"
        >
          Depois
        </button>

        <button
          type="button"
          data-testid="pwa-update-now-btn"
          :disabled="isUpdating"
          class="px-3 py-1.5 text-xs font-bold bg-dino-500 hover:bg-dino-600 disabled:opacity-50 text-surface-ground rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-dino-500/20 cursor-pointer disabled:cursor-not-allowed"
          @click="applyUpdate"
        >
          <app-icon v-if="isUpdating" :icon="Loader2" size="sm" :stroke-width="2.5" class="animate-spin" />
          <span>{{ isUpdating ? 'Atualizando...' : 'Atualizar agora' }}</span>
        </button>
      </div>
    </div>
  </transition>
</template>
