<script setup lang="ts">
import { FileJson, FolderOpen, Upload, X } from 'lucide-vue-next';
import { AppIcon } from '../../../shared/ui/AppIcon';
import type { CollectionImportModalEmits, CollectionImportModalProps } from './interfaces';
import { useCollectionImportModal } from './use-collection-import-modal';

const props = defineProps<CollectionImportModalProps>();
const emit = defineEmits<CollectionImportModalEmits>();

defineOptions({ name: 'CollectionImportModal' });

const { close, chooseFile, chooseFolder } = useCollectionImportModal(
  props,
  () => {
    emit('close');
  },
  () => {
    emit('selectFile');
  },
  () => {
    emit('selectFolder');
  },
);
</script>

<template>
  <teleport to="body">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        data-testid="import-modal-backdrop"
        class="fixed inset-0 bg-black/55 backdrop-blur-sm"
        @click="close"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Importar coleções e ambientes"
        class="relative z-10 w-full max-w-md bg-surface-panel border border-surface-border rounded-xl shadow-2xl overflow-hidden text-bone-100 font-sans"
      >
        <div class="flex items-center justify-between px-4 py-3.5 border-b border-surface-border bg-surface-ground/70">
          <div class="flex items-center gap-2.5">
            <div class="w-7 h-7 rounded-lg bg-dino-500/10 border border-dino-500/30 flex items-center justify-center text-dino-400 shrink-0">
              <app-icon :icon="Upload" size="md" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-bone-100">Como deseja importar?</h2>
              <p class="text-[11px] text-bone-200">Selecione uma pasta inteira ou arquivos individuais</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar modal de importação"
            title="Fechar"
            class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-hover text-bone-200 hover:text-bone-100 transition-colors cursor-pointer"
            @click="close"
          >
            <app-icon :icon="X" size="md" />
          </button>
        </div>

        <div class="p-4 space-y-2.5">
          <button
            type="button"
            data-testid="import-mode-folder"
            class="w-full p-3.5 rounded-xl border border-surface-border bg-surface-ground/60 hover:bg-surface-hover hover:border-dino-500/40 text-left transition-colors cursor-pointer flex items-start gap-3 group"
            @click="chooseFolder"
          >
            <div class="w-9 h-9 rounded-lg bg-dino-500/15 border border-dino-500/30 flex items-center justify-center text-dino-400 shrink-0 mt-0.5">
              <app-icon :icon="FolderOpen" size="md" />
            </div>
            <div class="min-w-0">
              <span class="block text-xs font-bold text-bone-100 group-hover:text-dino-300 transition-colors">
                Importar por Pasta
              </span>
              <span class="block text-[11px] text-bone-200 mt-0.5 leading-relaxed">
                Varre os arquivos JSON dentro da pasta e importa collections e environments automaticamente.
              </span>
            </div>
          </button>

          <button
            type="button"
            data-testid="import-mode-file"
            class="w-full p-3.5 rounded-xl border border-surface-border bg-surface-ground/60 hover:bg-surface-hover hover:border-dino-500/40 text-left transition-colors cursor-pointer flex items-start gap-3 group"
            @click="chooseFile"
          >
            <div class="w-9 h-9 rounded-lg bg-surface-panel border border-surface-border flex items-center justify-center text-bone-200 group-hover:text-dino-300 shrink-0 mt-0.5 transition-colors">
              <app-icon :icon="FileJson" size="md" />
            </div>
            <div class="min-w-0">
              <span class="block text-xs font-bold text-bone-100 group-hover:text-dino-300 transition-colors">
                Importar por Arquivo
              </span>
              <span class="block text-[11px] text-bone-200 mt-0.5 leading-relaxed">
                Escolha um ou mais arquivos JSON específicos de collection ou environment.
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>
