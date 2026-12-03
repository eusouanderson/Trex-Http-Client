<script setup lang="ts">
import { Check, Layers, ShieldCheck } from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { SideDrawer } from '../../../shared/ui/SideDrawer';
import { AuthEditor } from '../../request/AuthEditor';
import type {
  CollectionSettingsDrawerEmits,
  CollectionSettingsDrawerProps,
} from './interfaces';
import { useCollectionSettingsDrawer } from './use-collection-settings-drawer';

const props = defineProps<CollectionSettingsDrawerProps>();
const emit = defineEmits<CollectionSettingsDrawerEmits>();

defineOptions({ name: 'CollectionSettingsDrawer' });

const {
  collectionName,
  collectionDescription,
  collectionAuth,
  authSummary,
  requestCount,
  inheritingRequestsCount,
  overriddenRequestsCount,
  appliedFeedback,
  updateName,
  updateDescription,
  updateAuth,
  applyInheritToAllRequests,
  close,
} = useCollectionSettingsDrawer(
  () => props.collection,
  () => {
    emit('close');
  },
);
</script>

<template>
  <side-drawer
    :is-open="isOpen"
    title="Configurar Coleção"
    :subtitle="collectionName || 'Nenhuma coleção selecionada'"
    :icon="ShieldCheck"
    width="lg"
    @close="close"
  >
    <div v-if="collection" class="p-4 space-y-5">
      <section class="space-y-3 p-3.5 rounded-xl border border-surface-border bg-surface-ground/40">
        <div class="space-y-1.5">
          <label class="block text-[11px] font-semibold text-bone-200">
            Nome da Coleção
          </label>
          <input
            :value="collectionName"
            type="text"
            aria-label="Nome da coleção"
            placeholder="Nome da coleção"
            class="w-full bg-surface-ground border border-surface-border focus:border-dino-400 rounded-lg px-3 py-1.5 text-xs text-bone-100 placeholder-bone-200/50 focus:outline-none"
            @input="updateName(($event.target as HTMLInputElement).value)"
          />
        </div>

        <div class="space-y-1.5">
          <label class="block text-[11px] font-semibold text-bone-200">
            Descrição
          </label>
          <textarea
            :value="collectionDescription"
            rows="2"
            aria-label="Descrição da coleção"
            placeholder="Descrição opcional da coleção..."
            class="w-full bg-surface-ground border border-surface-border focus:border-dino-400 rounded-lg px-3 py-1.5 text-xs text-bone-100 placeholder-bone-200/50 focus:outline-none resize-none"
            @input="updateDescription(($event.target as HTMLTextAreaElement).value)"
          />
        </div>
      </section>

      <section class="rounded-xl border border-surface-border bg-surface-ground/30 overflow-hidden">
        <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-surface-border bg-surface-ground/60">
          <div class="space-y-0.5">
            <h3 class="text-xs font-bold text-bone-100">
              Autorização Compartilhada (Herdada)
            </h3>
            <p class="text-[11px] text-bone-200">
              Requisições com "Herdar da Coleção" usam automaticamente esta configuração e variáveis &#123;&#123;ambiente&#125;&#125;.
            </p>
          </div>
          <span
            class="px-2 py-0.5 text-[10px] font-semibold rounded-md border shrink-0"
            :class="
              authSummary.isConfigured
                ? 'bg-dino-500/15 text-dino-300 border-dino-500/40'
                : 'bg-surface-panel text-bone-200 border-surface-border'
            "
          >
            {{ authSummary.label }}
          </span>
        </div>

        <auth-editor
          :key="collection.id"
          :model-value="collectionAuth"
          :allow-inherit="false"
          @update:model-value="updateAuth"
        />
      </section>

      <section class="p-3.5 rounded-xl border border-surface-border bg-surface-ground/40 flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-1.5 text-xs font-semibold text-bone-100">
            <app-icon :icon="Layers" size="xs" class="text-dino-400" />
            <span>Herança nas Requisições</span>
          </div>
          <p class="text-[11px] text-bone-200 font-mono">
            {{ inheritingRequestsCount }} herdando · {{ overriddenRequestsCount }} personalizadas ({{ requestCount }} total)
          </p>
        </div>

        <button
          type="button"
          data-testid="collection-apply-inherit-all"
          :disabled="requestCount === 0"
          class="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          :class="
            appliedFeedback
              ? 'bg-dino-500/20 text-dino-300 border-dino-500/40'
              : 'bg-surface-panel hover:bg-surface-hover text-bone-100 hover:text-dino-300 border-surface-border'
          "
          @click="applyInheritToAllRequests"
        >
          <app-icon v-if="appliedFeedback" :icon="Check" size="xs" />
          <span>{{ appliedFeedback ? 'Aplicado!' : 'Aplicar herança em todas' }}</span>
        </button>
      </section>
    </div>
  </side-drawer>
</template>
