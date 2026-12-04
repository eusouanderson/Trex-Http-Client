<script setup lang="ts">
import { X } from 'lucide-vue-next';
import { AppIcon } from '../AppIcon';
import type { SideDrawerEmits, SideDrawerProps } from './interfaces';
import { useSideDrawer } from './use-side-drawer';

const props = withDefaults(defineProps<SideDrawerProps>(), {
  subtitle: undefined,
  icon: undefined,
  width: 'md',
  closeOnEscape: true,
  transparentBackdrop: false,
});

const emit = defineEmits<SideDrawerEmits>();

defineOptions({ name: 'SideDrawer' });

const { panelWidthClass, backdropClass, close, handleBackdropClick } = useSideDrawer(props, () => {
  emit('close');
});
</script>

<template>
  <teleport to="body">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex justify-end overflow-hidden">
      <transition
        appear
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          data-testid="side-drawer-backdrop"
          class="fixed inset-0"
          :class="backdropClass"
          @click="handleBackdropClick"
        />
      </transition>

      <transition
        appear
        enter-active-class="transition-transform duration-200 ease-out"
        enter-from-class="translate-x-full"
        enter-to-class="translate-x-0"
        leave-active-class="transition-transform duration-150 ease-in"
        leave-from-class="translate-x-0"
        leave-to-class="translate-x-full"
      >
        <aside
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          class="relative z-10 w-full h-full bg-surface-panel border-l border-surface-border shadow-2xl flex flex-col overflow-hidden text-bone-100 font-sans"
          :class="panelWidthClass"
        >
          <header class="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-surface-border bg-surface-ground/70 shrink-0">
            <div class="flex items-center gap-2.5 min-w-0">
              <div
                v-if="icon"
                class="w-7 h-7 rounded-lg bg-dino-500/10 border border-dino-500/30 flex items-center justify-center text-dino-400 shrink-0"
              >
                <app-icon :icon="icon" size="md" />
              </div>
              <div class="min-w-0">
                <h2 class="text-sm font-bold text-bone-100 truncate">{{ title }}</h2>
                <p v-if="subtitle" class="text-[11px] text-bone-200 truncate">{{ subtitle }}</p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Fechar painel"
              title="Fechar"
              class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-hover text-bone-200 hover:text-bone-100 transition-colors cursor-pointer shrink-0"
              @click="close"
            >
              <app-icon :icon="X" size="md" />
            </button>
          </header>

          <div class="flex-1 overflow-y-auto">
            <slot />
          </div>

          <footer
            v-if="$slots.footer"
            class="px-4 py-3 border-t border-surface-border bg-surface-ground/60 shrink-0"
          >
            <slot name="footer" />
          </footer>
        </aside>
      </transition>
    </div>
  </teleport>
</template>
