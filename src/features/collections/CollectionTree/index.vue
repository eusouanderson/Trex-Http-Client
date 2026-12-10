<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  GripVertical,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-vue-next';
import type { CollectionItem } from '../interfaces';
import type { CollectionTreeProps, CollectionTreeEmits } from './interfaces';
import { useCollectionTree } from './use-collection-tree';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { ContextMenu } from '../../../shared/ui/ContextMenu';
import { ShortcutTooltip } from '../../../shared/ui/ShortcutTooltip';
import { CollectionImportModal } from '../CollectionImportModal';
import { CollectionRunnerModal } from '../CollectionRunnerModal';

defineProps<CollectionTreeProps>();
const emit = defineEmits<CollectionTreeEmits>();

const handleSelect = (item: CollectionItem): void => {
  emit('selectItem', item);
};

const {
  searchQuery,
  collections,
  filteredCollections,
  selectedItemId,
  editingItemId,
  editingItemName,
  editingCollectionId,
  editingCollectionName,
  isExpanded,
  toggleExpand,
  addNewRequest,
  addNewCollection,
  deleteCol,
  deleteItm,
  select,
  startRenaming,
  saveRename,
  cancelRename,
  startRenamingCollection,
  saveRenameCollection,
  cancelRenameCollection,
  setFileInputRef,
  setFolderInputRef,
  isImportModalOpen,
  importFeedback,
  openImportModal,
  closeImportModal,
  clearImportFeedback,
  triggerFileInput,
  triggerFolderInput,
  handleFileInputChange,
  handleFolderInputChange,
  isDraggableDisabled,
  handleReorderCollections,
  handleReorderItems,
  isContextMenuOpen,
  contextMenuPos,
  contextMenuItems,
  openCollectionContextMenu,
  closeContextMenu,
  isRunnerModalOpen,
  runnerModalCollection,
  closeRunnerModal,
  openCollectionSettings,
  hasCollectionAuth,
} = useCollectionTree(handleSelect);
</script>

<template>
  <div class="h-full flex flex-col bg-surface-panel select-none">
    <div class="p-3 border-b border-surface-border space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold uppercase tracking-wider text-fossil-300">Coleções</span>
        <div class="flex gap-1.5">
            <button
            type="button"
            class="px-2 py-1 text-xs font-semibold text-dino-300 hover:text-dino-200 bg-dino-500/10 hover:bg-dino-500/20 border border-dino-500/30 rounded flex items-center gap-1 transition-colors"
            @click="openImportModal"
          >
            <app-icon :icon="Upload" size="xs" />
            <span>Importar</span>
          </button>
          <input
            :ref="setFileInputRef"
            type="file"
            accept=".json"
            multiple
            aria-label="Importar arquivo de coleção ou ambiente JSON"
            class="hidden"
            @change="handleFileInputChange"
          />
          <input
            :ref="setFolderInputRef"
            type="file"
            webkitdirectory
            multiple
            aria-label="Importar pasta com coleções e ambientes JSON"
            class="hidden"
            @change="handleFolderInputChange"
          />
          <shortcut-tooltip shortcut-id="new-collection" position="bottom">
            <button
              type="button"
              class="px-2 py-1 text-xs font-semibold text-dino-300 hover:text-dino-200 bg-dino-500/10 hover:bg-dino-500/20 border border-dino-500/30 rounded flex items-center gap-1 transition-colors"
              @click="addNewCollection()"
            >
              <app-icon :icon="Plus" size="xs" />
              <span>Nova</span>
            </button>
          </shortcut-tooltip>
        </div>
      </div>

      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          aria-label="Filtrar requisições"
          placeholder="Filtrar requisições..."
          class="w-full bg-surface-ground border border-surface-border rounded-lg pl-7 pr-3 py-1.5 text-xs text-bone-100 placeholder-fossil-500 focus:outline-none focus:border-dino-400"
        />
        <app-icon :icon="Search" size="xs" class="absolute left-2.5 top-2.5 text-fossil-500 pointer-events-none" />
      </div>

      <div
        v-if="importFeedback"
        data-testid="import-feedback-banner"
        class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-dino-500/10 border border-dino-500/30 text-[11px] text-dino-300"
      >
        <span class="truncate">{{ importFeedback }}</span>
        <button
          type="button"
          aria-label="Fechar aviso de importação"
          class="text-dino-300 hover:text-bone-100 transition-colors cursor-pointer shrink-0 inline-flex items-center"
          @click="clearImportFeedback"
        >
          <app-icon :icon="X" size="xs" />
        </button>
      </div>
    </div>

    <vue-draggable
      v-model="collections"
      :animation="150"
      :disabled="isDraggableDisabled"
      handle=".col-drag-handle"
      draggable=".collection-card"
      item-key="id"
      class="flex-1 overflow-y-auto p-2 space-y-1"
      @end="handleReorderCollections(collections)"
    >
      <div
        v-for="collection in (isDraggableDisabled ? filteredCollections : collections)"
        :key="collection.id"
        class="collection-card rounded-lg overflow-hidden border transition-all duration-200 mb-2"
        :class="isExpanded(collection.id) ? 'border-surface-border bg-surface-panel/40 shadow-sm' : 'border-surface-border/50 bg-surface-ground/30 hover:border-surface-border'"
      >
        <div
          class="collection-card-header flex items-center justify-between px-2.5 py-1.5 hover:bg-surface-hover cursor-pointer group transition-colors select-none"
          @click="toggleExpand(collection.id)"
          @contextmenu.prevent="openCollectionContextMenu($event, collection)"
        >
          <div class="flex items-center gap-1.5 truncate flex-1 min-w-0 mr-1">
            <span
              class="col-drag-handle w-5 h-5 flex items-center justify-center text-fossil-400 hover:text-dino-400 cursor-grab active:cursor-grabbing shrink-0 rounded hover:bg-surface-border/60 transition-colors select-none"
              :class="{ 'opacity-30 cursor-not-allowed': isDraggableDisabled }"
              :title="isDraggableDisabled ? 'Desative a busca para reorganizar' : 'Arrastar para reorganizar coleção'"
              @click.stop
            >
              <app-icon :icon="GripVertical" size="sm" class="pointer-events-none" />
            </span>
            <span
              class="w-3.5 h-3.5 flex items-center justify-center text-fossil-400 transition-transform duration-200 shrink-0 group-hover:text-bone-100"
              :class="isExpanded(collection.id) ? 'rotate-90 text-dino-400' : ''"
            >
              <app-icon :icon="ChevronRight" size="xs" />
            </span>
            <app-icon
              :icon="isExpanded(collection.id) ? FolderOpen : Folder"
              size="sm"
              class="text-amber-400/90"
            />
            <input
              v-if="editingCollectionId === collection.id"
              v-model="editingCollectionName"
              type="text"
              aria-label="Nome da coleção"
              autofocus
              class="bg-surface-ground border border-dino-400 rounded px-1.5 py-0.5 text-xs text-bone-100 focus:outline-none w-full font-sans shadow-sm"
              @click.stop
              @dblclick.stop
              @keydown.enter.stop="saveRenameCollection(collection.id)"
              @keydown.esc.stop="cancelRenameCollection"
              @blur="saveRenameCollection(collection.id)"
            />
            <span
              v-else
              class="text-xs font-semibold text-bone-200 truncate select-none group-hover:text-bone-100"
              title="Clique duas vezes para renomear"
              @dblclick.stop="startRenamingCollection(collection)"
            >
              {{ collection.name }}
            </span>
            <span
              v-if="editingCollectionId !== collection.id"
              class="text-[10px] text-fossil-500 shrink-0 px-1 py-0.2 bg-surface-ground/60 rounded border border-surface-border/40 font-mono"
            >
              {{ collection.items.length }}
            </span>
          </div>

          <div
            v-if="editingCollectionId !== collection.id"
            class="flex items-center gap-1 transition-opacity"
            @click.stop
            @dblclick.stop
          >
            <button
              type="button"
              data-testid="collection-auth-button"
              :title="hasCollectionAuth(collection) ? 'Autorização da coleção ativa (clique para configurar)' : 'Configurar autorização da coleção'"
              aria-label="Configurar autorização da coleção"
              class="w-5 h-5 flex items-center justify-center rounded transition-opacity cursor-pointer"
              :class="
                hasCollectionAuth(collection)
                  ? 'opacity-100 text-dino-400 hover:bg-surface-border'
                  : 'opacity-0 group-hover:opacity-100 text-bone-200 hover:text-dino-400 hover:bg-surface-border'
              "
              @click.stop="openCollectionSettings(collection.id)"
              @dblclick.stop
            >
              <app-icon :icon="ShieldCheck" size="xs" />
            </button>
            <shortcut-tooltip shortcut-id="new-tab" position="top">
              <button
                type="button"
                title="Nova Requisição"
                class="w-5 h-5 flex items-center justify-center text-dino-400 hover:bg-surface-border rounded opacity-0 group-hover:opacity-100 transition-opacity"
                @click.stop="addNewRequest(collection.id)"
                @dblclick.stop
              >
                <app-icon :icon="Plus" size="xs" />
              </button>
            </shortcut-tooltip>
            <button
              type="button"
              title="Excluir Coleção"
              class="w-5 h-5 flex items-center justify-center text-fossil-400 hover:text-magma-400 hover:bg-surface-border rounded opacity-0 group-hover:opacity-100 transition-opacity"
              @click.stop="deleteCol(collection.id)"
              @dblclick.stop
            >
              <app-icon :icon="X" size="xs" />
            </button>
          </div>
        </div>

        <transition name="trex-collapse-content">
          <vue-draggable
            v-if="isExpanded(collection.id)"
            v-model="collection.items"
            :animation="150"
            :disabled="isDraggableDisabled"
            handle=".item-drag-handle"
            draggable=".request-item-card"
            item-key="id"
            class="pl-3 pr-1 py-1 space-y-0.5 border-t border-surface-border/30 min-h-[8px]"
            @end="handleReorderItems(collection.id, collection.items)"
          >
            <div
              v-for="item in collection.items"
              :key="item.id"
              class="request-item-card flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer group text-xs transition-colors"
              :class="selectedItemId === item.id ? 'bg-dino-500/20 text-dino-200 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
              @click="select(item)"
            >
              <div class="flex items-center gap-1.5 truncate flex-1 min-w-0 mr-1">
                <span
                  class="item-drag-handle w-4 h-4 flex items-center justify-center text-fossil-500 hover:text-dino-400 cursor-grab active:cursor-grabbing shrink-0 rounded hover:bg-surface-border/40 transition-colors mr-0.5 select-none"
                  :class="{ 'opacity-30 cursor-not-allowed': isDraggableDisabled }"
                  :title="isDraggableDisabled ? 'Desative a busca para reorganizar' : 'Arrastar para reorganizar requisição'"
                  @click.stop
                >
                  <app-icon :icon="GripVertical" size="xs" class="pointer-events-none" />
                </span>

                <span
                  v-if="item.method === 'GET'"
                  class="text-[10px] font-black text-dino-400 w-7 tracking-tighter shrink-0"
                >
                  GET
                </span>
                <span
                  v-else-if="item.method === 'POST'"
                  class="text-[10px] font-black text-amber-400 w-7 tracking-tighter shrink-0"
                >
                  POST
                </span>
                <span
                  v-else-if="item.method === 'PUT'"
                  class="text-[10px] font-black text-blue-400 w-7 tracking-tighter shrink-0"
                >
                  PUT
                </span>
                <span
                  v-else-if="item.method === 'PATCH'"
                  class="text-[10px] font-black text-purple-400 w-7 tracking-tighter shrink-0"
                >
                  PATCH
                </span>
                <span
                  v-else-if="item.method === 'DELETE'"
                  class="text-[10px] font-black text-magma-400 w-7 tracking-tighter shrink-0"
                >
                  DEL
                </span>
                <span
                  v-else
                  class="text-[10px] font-black text-fossil-400 w-7 tracking-tighter shrink-0"
                >
                  {{ item.method ?? 'REQ' }}
                </span>

                <span
                  v-if="item.status"
                  class="text-[9px] font-bold px-1 py-0.5 rounded font-mono shrink-0"
                  :class="{
                    'text-dino-400 bg-dino-500/10': item.status >= 200 && item.status < 300,
                    'text-amber-400 bg-amber-500/10': item.status >= 300 && item.status < 400,
                    'text-magma-400 bg-magma-500/10': item.status >= 400,
                  }"
                >
                  {{ item.status }}
                </span>

                <input
                  v-if="editingItemId === item.id"
                  v-model="editingItemName"
                  type="text"
                  aria-label="Nome da requisição"
                  autofocus
                  class="bg-surface-ground border border-dino-400 rounded px-1.5 py-0.5 text-xs text-bone-100 focus:outline-none w-full font-sans shadow-sm"
                  @click.stop
                  @dblclick.stop
                  @keydown.enter.stop="saveRename(collection.id, item.id)"
                  @keydown.esc.stop="cancelRename"
                  @blur="saveRename(collection.id, item.id)"
                />
                <span
                  v-else
                  class="truncate text-xs select-none"
                  title="Clique duas vezes para renomear"
                  @dblclick.stop="startRenaming(item)"
                >
                  {{ item.name }}
                </span>
              </div>

              <button
                v-if="editingItemId !== item.id"
                type="button"
                title="Excluir"
                class="w-4 h-4 flex items-center justify-center text-fossil-500 hover:text-magma-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                @click.stop="deleteItm(collection.id, item.id)"
                @dblclick.stop
              >
                <app-icon :icon="X" size="xs" />
              </button>
            </div>

            <div
              v-if="collection.items.length === 0"
              class="p-2 text-center text-[11px] text-fossil-500"
            >
              Nenhuma requisição criada
            </div>
          </vue-draggable>
        </transition>
      </div>
    </vue-draggable>

    <context-menu
      :is-open="isContextMenuOpen"
      :x="contextMenuPos.x"
      :y="contextMenuPos.y"
      :items="contextMenuItems"
      @close="closeContextMenu"
    />

    <collection-runner-modal
      :is-open="isRunnerModalOpen"
      :collection="runnerModalCollection"
      @close="closeRunnerModal"
    />

    <collection-import-modal
      :is-open="isImportModalOpen"
      @close="closeImportModal"
      @select-file="triggerFileInput"
      @select-folder="triggerFolderInput"
    />
  </div>
</template>


