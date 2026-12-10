<script setup lang="ts">
import {
  Braces,
  Check,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Plus,
  Search,
  Settings,
  Trash2,
} from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { SideDrawer } from '../../../shared/ui/SideDrawer';
import type {
  EnvironmentQuickDrawerEmits,
  EnvironmentQuickDrawerProps,
} from './interfaces';
import { useEnvironmentQuickDrawer } from './use-environment-quick-drawer';

defineProps<EnvironmentQuickDrawerProps>();
const emit = defineEmits<EnvironmentQuickDrawerEmits>();

defineOptions({ name: 'EnvironmentQuickDrawer' });

const {
  environments,
  activeEnvironment,
  searchQuery,
  filteredVariables,
  enabledCount,
  areAllMasked,
  copiedVariableId,
  selectEnvironment,
  addVariable,
  updateVariable,
  removeVariable,
  isVariableMasked,
  toggleVariableMask,
  toggleAllMasks,
  copyVariableToken,
  openManager,
  close,
} = useEnvironmentQuickDrawer(
  () => {
    emit('close');
  },
  () => {
    emit('openManager');
  },
);
</script>

<template>
  <side-drawer
    :is-open="isOpen"
    title="Variáveis do Ambiente"
    :subtitle="activeEnvironment ? activeEnvironment.name : 'Nenhum ambiente ativo'"
    :icon="Braces"
    width="md"
    :transparent-backdrop="true"
    @close="close"
  >
    <div class="p-4 space-y-4">
      <div v-if="environments.length > 0" class="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          v-for="env in environments"
          :key="env.id"
          type="button"
          class="px-2.5 py-1 text-[11px] font-medium rounded-lg border whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          :class="
            activeEnvironment?.id === env.id
              ? 'bg-dino-500/15 text-dino-300 border-dino-500/40 font-semibold'
              : 'bg-surface-ground/70 text-bone-200 border-surface-border hover:bg-surface-hover hover:text-bone-100'
          "
          @click="selectEnvironment(env.id)"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0"
            :class="activeEnvironment?.id === env.id ? 'bg-dino-400' : 'bg-bone-200/40'"
          />
          <span>{{ env.name }}</span>
        </button>
      </div>

      <template v-if="activeEnvironment">
        <div class="flex items-center gap-2">
          <div class="relative flex-1">
            <input
              v-model="searchQuery"
              type="text"
              aria-label="Filtrar variáveis do ambiente"
              placeholder="Filtrar chave ou valor..."
              class="w-full bg-surface-ground border border-surface-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-bone-100 placeholder-bone-200/60 focus:outline-none focus:border-dino-400"
            />
            <app-icon
              :icon="Search"
              size="xs"
              class="absolute left-2.5 top-2.5 text-bone-200/70 pointer-events-none"
            />
          </div>

          <button
            type="button"
            data-testid="quick-env-toggle-all-masks"
            :title="areAllMasked ? 'Mostrar todos os valores' : 'Ocultar todos os valores'"
            aria-label="Alternar visibilidade de todas as variáveis"
            class="px-2.5 py-1.5 text-xs rounded-lg border border-surface-border bg-surface-ground hover:bg-surface-hover text-bone-200 hover:text-bone-100 transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
            @click="toggleAllMasks"
          >
            <app-icon :icon="areAllMasked ? Eye : EyeOff" size="sm" />
          </button>

          <button
            type="button"
            class="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-dino-500 hover:bg-dino-600 text-surface-ground transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
            @click="addVariable"
          >
            <app-icon :icon="Plus" size="xs" />
            <span>Nova Variável</span>
          </button>
        </div>

        <div v-if="filteredVariables.length > 0" class="space-y-2">
          <div
            v-for="v in filteredVariables"
            :key="v.id"
            class="p-2.5 rounded-xl border transition-colors space-y-1.5"
            :class="
              v.enabled
                ? 'bg-surface-ground/60 border-surface-border hover:border-surface-hover'
                : 'bg-surface-ground/25 border-surface-border/50 opacity-60'
            "
          >
            <div class="flex items-center gap-2">
              <input
                :checked="v.enabled"
                type="checkbox"
                aria-label="Habilitar variável"
                class="trex-checkbox cursor-pointer"
                @change="updateVariable(v.id, 'enabled', ($event.target as HTMLInputElement).checked)"
              />

              <input
                :value="v.key"
                type="text"
                aria-label="Nome da variável"
                placeholder="nome_da_chave"
                class="flex-1 min-w-0 bg-surface-panel/70 border border-transparent hover:border-surface-border focus:border-dino-400 rounded-md px-2 py-1 text-xs font-mono font-semibold text-dino-300 placeholder-bone-200/50 focus:outline-none"
                @input="updateVariable(v.id, 'key', ($event.target as HTMLInputElement).value)"
              />

              <button
                type="button"
                title="Copiar {{chave}}"
                aria-label="Copiar referência da variável"
                class="p-1 text-bone-200 hover:text-dino-300 hover:bg-surface-hover rounded-md transition-colors cursor-pointer inline-flex items-center shrink-0"
                @click="copyVariableToken(v.id, v.key)"
              >
                <app-icon
                  :icon="copiedVariableId === v.id ? Check : Copy"
                  size="xs"
                  :class="copiedVariableId === v.id ? 'text-dino-400' : ''"
                />
              </button>

              <button
                type="button"
                :title="isVariableMasked(v.id) ? 'Mostrar valor' : 'Ocultar valor'"
                aria-label="Alternar visibilidade do valor"
                class="p-1 text-bone-200 hover:text-bone-100 hover:bg-surface-hover rounded-md transition-colors cursor-pointer inline-flex items-center shrink-0"
                @click="toggleVariableMask(v.id)"
              >
                <app-icon :icon="isVariableMasked(v.id) ? EyeOff : Eye" size="xs" />
              </button>

              <button
                type="button"
                title="Remover variável"
                aria-label="Remover variável"
                class="p-1 text-bone-200/70 hover:text-magma-400 hover:bg-surface-hover rounded-md transition-colors cursor-pointer inline-flex items-center shrink-0"
                @click="removeVariable(v.id)"
              >
                <app-icon :icon="Trash2" size="xs" />
              </button>
            </div>

            <input
              :value="v.value"
              :type="isVariableMasked(v.id) ? 'password' : 'text'"
              aria-label="Valor da variável"
              placeholder="valor..."
              class="w-full bg-surface-ground/80 border border-surface-border/60 focus:border-dino-400 rounded-md px-2.5 py-1.5 text-xs font-mono text-bone-100 placeholder-bone-200/50 focus:outline-none"
              @input="updateVariable(v.id, 'value', ($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>

        <div
          v-else
          class="p-6 text-center text-xs text-bone-200/70 border border-dashed border-surface-border rounded-xl"
        >
          Nenhuma variável encontrada.
        </div>
      </template>

      <div
        v-else
        class="p-6 text-center space-y-3 border border-dashed border-surface-border rounded-xl bg-surface-ground/30"
      >
        <div class="w-11 h-11 mx-auto rounded-xl bg-surface-panel border border-surface-border flex items-center justify-center text-bone-200">
          <app-icon :icon="Globe" size="lg" />
        </div>
        <div>
          <h3 class="text-xs font-bold text-bone-100">Nenhum ambiente ativo</h3>
          <p class="text-[11px] text-bone-200 mt-1">
            Selecione um ambiente acima ou abra o gerenciador para criar e configurar variáveis.
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] text-bone-200 font-mono">
          {{ enabledCount }} ativas / {{ activeEnvironment?.variables.length ?? 0 }} total
        </span>

        <button
          type="button"
          data-testid="quick-env-open-manager"
          class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-surface-border bg-surface-panel hover:bg-surface-hover text-bone-200 hover:text-dino-300 transition-colors cursor-pointer inline-flex items-center gap-1.5"
          @click="openManager"
        >
          <app-icon :icon="Settings" size="xs" />
          <span>Gerenciar Ambientes</span>
        </button>
      </div>
    </template>
  </side-drawer>
</template>
