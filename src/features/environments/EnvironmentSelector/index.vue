<script setup lang="ts">
import { Check, ChevronDown, Globe, Settings } from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import type { EnvironmentSelectorEmits } from './interfaces';
import { useEnvironmentSelector } from './use-environment-selector';

const emit = defineEmits<EnvironmentSelectorEmits>();

defineOptions({ name: 'EnvironmentSelector' });

const {
  environments,
  activeEnvironment,
  activeLabel,
  isOpen,
  setContainerRef,
  toggleDropdown,
  handleSelectEnvironment,
  openManager,
} = useEnvironmentSelector(() => {
  emit('openManager');
});
</script>

<template>
  <div :ref="setContainerRef" class="relative">
    <button
      type="button"
      data-testid="env-selector-trigger"
      aria-label="Selecionar ambiente ativo"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      class="h-7 px-2.5 bg-surface-ground/80 hover:bg-surface-hover/70 border rounded-lg text-xs flex items-center gap-2 transition-all cursor-pointer min-w-[155px] max-w-[220px]"
      :class="
        isOpen
          ? 'border-dino-400 text-bone-100 shadow-sm'
          : activeEnvironment
            ? 'border-dino-500/40 text-bone-100 hover:border-dino-400/70'
            : 'border-surface-border text-fossil-300 hover:border-surface-hover'
      "
      @click="toggleDropdown"
    >
      <span
        class="w-2 h-2 rounded-full shrink-0 transition-all"
        :class="
          activeEnvironment
            ? 'bg-dino-400 shadow-[0_0_6px_rgb(var(--color-accent-rgb)/0.65)]'
            : 'bg-fossil-600'
        "
      />
      <app-icon
        :icon="Globe"
        size="xs"
        :class="activeEnvironment ? 'text-dino-400' : 'text-fossil-400'"
      />
      <span
        class="truncate flex-1 text-left"
        :class="activeEnvironment ? 'font-medium text-bone-100' : 'text-fossil-400'"
      >
        {{ activeLabel }}
      </span>
      <span
        v-if="activeEnvironment"
        class="text-[10px] font-mono px-1.5 rounded bg-surface-panel text-fossil-400 border border-surface-border/60 shrink-0"
      >
        {{ activeEnvironment.variables.length }}
      </span>
      <app-icon
        :icon="ChevronDown"
        size="xs"
        class="transition-transform duration-150 text-fossil-400"
        :class="isOpen ? 'rotate-180 text-dino-400' : ''"
      />
    </button>

    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div
        v-if="isOpen"
        data-testid="env-selector-menu"
        role="listbox"
        aria-label="Lista de ambientes"
        class="absolute right-0 mt-1.5 w-64 bg-surface-panel border border-surface-border rounded-xl shadow-2xl py-1.5 z-50 backdrop-blur-md text-xs select-none"
      >
        <button
          type="button"
          data-testid="env-option-none"
          role="option"
          :aria-selected="activeEnvironment === null"
          class="w-full px-3 py-1.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          :class="
            activeEnvironment === null
              ? 'text-bone-100 bg-surface-hover/70 font-medium'
              : 'text-fossil-400 hover:text-bone-100 hover:bg-surface-hover/50'
          "
          @click="handleSelectEnvironment('none')"
        >
          <div class="flex items-center gap-2 truncate">
            <span class="w-2 h-2 rounded-full bg-fossil-600 shrink-0" />
            <span class="truncate">Sem Ambiente</span>
          </div>
          <app-icon v-if="activeEnvironment === null" :icon="Check" size="xs" class="text-dino-400" />
        </button>

        <div class="my-1 border-t border-surface-border/60" />

        <div class="px-3 py-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-fossil-500">
          <span>Ambientes</span>
          <span class="font-mono">{{ environments.length }}</span>
        </div>

        <div class="max-h-56 overflow-y-auto">
          <button
            v-for="env in environments"
            :key="env.id"
            type="button"
            :data-testid="`env-option-${env.id}`"
            role="option"
            :aria-selected="activeEnvironment?.id === env.id"
            class="w-full px-3 py-1.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            :class="
              activeEnvironment?.id === env.id
                ? 'text-dino-300 bg-dino-500/10 font-semibold'
                : 'text-bone-200 hover:text-bone-100 hover:bg-surface-hover/50'
            "
            @click="handleSelectEnvironment(env.id)"
          >
            <div class="flex items-center gap-2 truncate min-w-0">
              <span
                class="w-2 h-2 rounded-full shrink-0"
                :class="activeEnvironment?.id === env.id ? 'bg-dino-400' : 'bg-fossil-500'"
              />
              <span class="truncate">{{ env.name }}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-[10px] font-mono text-fossil-400 bg-surface-ground/70 px-1.5 rounded border border-surface-border/50">
                {{ env.variables.length }}
              </span>
              <app-icon
                v-if="activeEnvironment?.id === env.id"
                :icon="Check"
                size="xs"
                class="text-dino-400"
              />
            </div>
          </button>

          <div
            v-if="environments.length === 0"
            class="px-3 py-2 text-[11px] text-fossil-500 text-center"
          >
            Nenhum ambiente criado
          </div>
        </div>

        <div class="my-1 border-t border-surface-border/60" />

        <button
          type="button"
          data-testid="env-manage-option"
          class="w-full px-3 py-1.5 flex items-center gap-2 text-left text-dino-300 hover:text-dino-200 hover:bg-dino-500/10 font-semibold transition-colors cursor-pointer"
          @click="openManager"
        >
          <app-icon :icon="Settings" size="xs" />
          <span>Gerenciar Ambientes</span>
        </button>
      </div>
    </transition>
  </div>
</template>
