<script setup lang="ts">
import { ref } from 'vue';
import {
  Columns2,
  ExternalLink,
  FileJson,
  Globe,
  Keyboard,
  LayoutDashboard,
  LayoutPanelLeft,
  Lightbulb,
  Maximize2,
  Minimize2,
  Network,
  Palette,
  Rows2,
  ScrollText,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-vue-next';
import { CodeEditor } from '../../../shared/editor/CodeEditor';
import { AppIcon } from '../../../shared/ui/AppIcon';
import { ThemeIcon } from '../../../shared/ui/ThemeIcon';
import { TrexLogo } from '../../../shared/ui/TrexLogo';
import { ShortcutsSection } from '../../shortcuts';
import { useSettings } from '../use-settings';
import type { SettingsModalEmits } from './interfaces';
import { useSettingsModal } from './use-settings-modal';

const emit = defineEmits<SettingsModalEmits>();

const { isOpen } = useSettings();
const appVersion = __APP_VERSION__;
const commitHash = __COMMIT_HASH__;
const {
  activeTab,
  settings,
  jurassicThemes,
  customThemeError,
  jsonPreviewCode,
  jsonColorFields,
  contributors,
  availableFonts,
  setFontFamily,
  setTab,
  setTheme,
  setOrientation,
  setDensity,
  setPanelLayout,
  setTimeoutValue,
  setRetryAttempts,
  toggleFollowRedirects,
  isCorsProxyUrlValid,
  toggleCorsProxy,
  setCorsProxyUrl,
  setJsonColor,
  importCustomTheme,
  deleteCustomTheme,
  downloadThemeTemplate,
  resetAll,
  close,
  activeEnvironmentName,
  totalEnvironments,
  openEnvironmentManager,
  issuesUrl,
} = useSettingsModal({
  onOpenEnvironmentManager: () => {
    emit('openEnvironmentManager');
  },
});

const fileInputRef = ref<HTMLInputElement | null>(null);

const triggerFileInput = (): void => {
  fileInputRef.value?.click();
};

const handleFileImport = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const result = e.target?.result;
    if (typeof result === 'string') {
      importCustomTheme(result);
    }
  };
  reader.readAsText(file);
  target.value = '';
};

const isCustomTheme = (themeId: string): boolean => {
  return settings.value.customThemes.some((t) => t.id === themeId);
};
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    @click.self="close"
  >
    <div
      class="w-full max-w-3xl bg-surface-panel border border-surface-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
    >
      <header class="flex items-center justify-between px-6 py-4 border-b border-surface-border bg-surface-ground/50">
        <div class="flex items-center gap-2">
          <trex-logo size="sm" />
          <div>
            <h2 class="text-base font-semibold text-bone-100">Configurações do T-Rex</h2>
            <p class="text-xs text-fossil-400">Personalize seu ambiente, comportamento e HTTP client</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Fechar configurações"
          class="p-1.5 text-fossil-400 hover:text-bone-100 hover:bg-surface-hover rounded-lg transition-colors inline-flex items-center justify-center"
          @click="close"
        >
          <app-icon :icon="X" size="md" />
        </button>
      </header>

      <div class="flex flex-1 overflow-hidden">
        <nav class="w-48 p-3 space-y-1 border-r border-surface-border bg-surface-ground/30">
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg cursor-pointer"
            :class="activeTab === 'general' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('general')"
          >
            <app-icon :icon="Settings" size="md" />
            <span>Layout</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg cursor-pointer"
            :class="activeTab === 'environments' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('environments')"
          >
            <app-icon :icon="Globe" size="md" />
            <span>Ambientes</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg"
            :class="activeTab === 'theme' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('theme')"
          >
            <app-icon :icon="Palette" size="md" />
            <span>Tema Jurássico</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg"
            :class="activeTab === 'json' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('json')"
          >
            <app-icon :icon="ScrollText" size="md" />
            <span>Editor JSON</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg"
            :class="activeTab === 'network' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('network')"
          >
            <app-icon :icon="Network" size="md" />
            <span>Rede & HTTP</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg cursor-pointer"
            :class="activeTab === 'shortcuts' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('shortcuts')"
          >
            <app-icon :icon="Keyboard" size="md" />
            <span>Atalhos</span>
          </button>
          <button
            type="button"
            class="flex items-center w-full gap-2 px-3 py-2 text-xs font-medium text-left transition-colors rounded-lg"
            :class="activeTab === 'contributors' ? 'bg-dino-500/20 text-dino-300 border border-dino-500/40' : 'text-fossil-300 hover:bg-surface-hover'"
            @click="setTab('contributors')"
          >
            <app-icon :icon="Users" size="md" />
            <span>Contribuidores</span>
          </button>
        </nav>

        <section class="flex-1 p-6 space-y-6 overflow-y-auto">
          <div v-if="activeTab === 'general'" class="space-y-5">
            <div>
              <label class="block mb-2 text-xs font-semibold text-bone-200">Orientação dos Painéis</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg"
                  :class="settings.orientation === 'horizontal' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setOrientation('horizontal')"
                >
                  <app-icon :icon="Columns2" size="md" />
                  <span>Lado a Lado (Horizontal)</span>
                </button>
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg"
                  :class="settings.orientation === 'vertical' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setOrientation('vertical')"
                >
                  <app-icon :icon="Rows2" size="md" />
                  <span>Cima e Baixo (Vertical)</span>
                </button>
              </div>
            </div>

            <div>
              <label class="block mb-2 text-xs font-semibold text-bone-200">Densidade Visual</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg"
                  :class="settings.density === 'comfortable' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setDensity('comfortable')"
                >
                  <app-icon :icon="Maximize2" size="md" />
                  <span>Confortável</span>
                </button>
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg"
                  :class="settings.density === 'compact' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setDensity('compact')"
                >
                  <app-icon :icon="Minimize2" size="md" />
                  <span>Compacto</span>
                </button>
              </div>
            </div>

            <div>
              <div class="flex items-baseline justify-between mb-2">
                <label class="block text-xs font-semibold text-bone-200">Estilo dos Painéis</label>
                <span class="text-[11px] text-fossil-400">Display the workspace as separate rounded panels with consistent spacing.</span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg cursor-pointer"
                  :class="settings.panelLayout === 'default' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setPanelLayout('default')"
                >
                  <app-icon :icon="LayoutPanelLeft" size="md" />
                  <span>Default Layout</span>
                </button>
                <button
                  type="button"
                  class="flex items-center justify-center gap-2 p-3 text-xs font-medium transition-all border rounded-lg cursor-pointer"
                  :class="settings.panelLayout === 'separated' ? 'border-dino-400 bg-dino-500/10 text-dino-300' : 'border-surface-border text-fossil-300 hover:bg-surface-hover'"
                  @click="setPanelLayout('separated')"
                >
                  <app-icon :icon="LayoutDashboard" size="md" />
                  <span>Separated Panels</span>
                </button>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="block text-xs font-semibold text-bone-200">Tipografia da Aplicação</label>
                <span class="text-[11px] text-fossil-400">
                  Fonte ativa: <strong class="font-mono text-dino-400">{{ settings.fontFamily }}</strong>
                </span>
              </div>
              <div class="grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                <button
                  v-for="font in availableFonts"
                  :key="font.id"
                  type="button"
                  class="flex flex-col gap-1 p-2.5 text-left transition-all border rounded-lg cursor-pointer"
                  :class="settings.fontFamily === font.id ? 'border-dino-400 bg-dino-500/10 text-dino-300 ring-1 ring-dino-500/30' : 'border-surface-border text-fossil-300 hover:bg-surface-hover hover:border-surface-border/80'"
                  @click="setFontFamily(font.id)"
                >
                  <div class="flex items-center justify-between w-full">
                    <span class="text-xs font-semibold text-bone-100" :style="{ fontFamily: font.cssValue }">{{ font.label }}</span>
                    <span
                      class="text-[9px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider"
                      :class="font.category === 'mono' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-surface-ground text-fossil-400 border border-surface-border'"
                    >
                      {{ font.category }}
                    </span>
                  </div>
                  <span class="text-[10px] text-fossil-400 line-clamp-1 leading-tight">{{ font.description }}</span>
                  <div class="text-[11px] text-fossil-300 mt-0.5 truncate select-none opacity-80" :style="{ fontFamily: font.cssValue }">
                    Aa Bb Cc 0123 &lt;=&gt; {}
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label class="block mb-2 text-xs font-semibold text-bone-200">Ambientes de Execução</label>
              <div class="flex items-center justify-between p-3 rounded-lg border border-surface-border bg-surface-ground/30">
                <div class="flex items-center gap-2.5">
                  <app-icon :icon="Globe" size="lg" class="text-dino-400" />
                  <div>
                    <span class="text-xs font-medium text-bone-100 block">Gerenciar Ambientes e Variáveis</span>
                    <span class="text-[11px] text-fossil-400">Ativo: {{ activeEnvironmentName }} ({{ totalEnvironments }} configurados)</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="px-3 py-1.5 bg-dino-500 hover:bg-dino-600 text-surface-ground font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  @click="openEnvironmentManager"
                >
                  Abrir
                </button>
              </div>
            </div>

            <div>
              <label class="block mb-2 text-xs font-semibold text-bone-200">Feedback e Sugestões</label>
              <div class="flex items-center justify-between p-3 rounded-lg border border-surface-border bg-surface-ground/30">
                <div class="flex items-center gap-2.5">
                  <app-icon :icon="Lightbulb" size="lg" class="text-amber-400" />
                  <div>
                    <span class="text-xs font-medium text-bone-100 block">Reportar Bugs ou Propor Features</span>
                    <span class="text-[11px] text-fossil-400">Encontrou algum problema ou tem sugestões? Abra uma issue no GitHub</span>
                  </div>
                </div>
                <a
                  :href="issuesUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-fossil-300 hover:text-bone-100 bg-surface-card hover:bg-surface-hover border border-surface-border rounded-lg transition-colors cursor-pointer"
                >
                  <span>Reportar Issue</span>
                  <app-icon :icon="ExternalLink" size="xs" class="text-fossil-500" />
                </a>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'environments'" class="space-y-6">
            <div>
              <h3 class="text-sm font-semibold text-bone-100">Gerenciamento de Ambientes & Variáveis</h3>
              <p class="text-xs text-fossil-400 mt-1">
                Configure ambientes (ex: Desenvolvimento, Staging, Produção) e defina variáveis dinâmicas no formato &#123;&#123;variavel&#125;&#125;.
              </p>
            </div>

            <div class="p-4 rounded-lg bg-surface-ground/40 border border-surface-border space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-xs font-semibold text-bone-200 block">Ambiente Ativo</span>
                  <span class="text-xs text-dino-400 font-mono">{{ activeEnvironmentName }}</span>
                </div>
                <div class="text-right">
                  <span class="text-xs font-semibold text-bone-200 block">Total de Ambientes</span>
                  <span class="text-xs text-fossil-400 font-mono">{{ totalEnvironments }}</span>
                </div>
              </div>

              <button
                type="button"
                class="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-dino-500 hover:bg-dino-600 text-surface-ground font-bold text-xs rounded-lg transition-colors cursor-pointer"
                @click="openEnvironmentManager"
              >
                <app-icon :icon="Globe" size="md" />
                <span>Gerenciar Ambientes e Variáveis</span>
              </button>
            </div>
          </div>

          <div v-if="activeTab === 'theme'" class="space-y-4">
            <div class="flex items-center justify-between pb-2 border-b border-surface-border">
              <div>
                <label class="block text-xs font-semibold text-bone-200">Temas Jurássicos & Customizados</label>
                <span class="text-[11px] text-fossil-400">
                  Tema ativo: <strong class="font-mono uppercase text-dino-400">{{ settings.theme }}</strong>
                </span>
              </div>

              <div class="flex items-center gap-2">
                <input
                  ref="fileInputRef"
                  type="file"
                  accept=".json,application/json"
                  aria-label="Importar arquivo de tema JSON"
                  class="hidden"
                  @change="handleFileImport"
                />
                <button
                  type="button"
                  class="px-2.5 py-1.5 text-xs bg-surface-card hover:bg-surface-hover border border-surface-border text-bone-200 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                  title="Baixar modelo JSON para criar seu próprio tema"
                  @click="downloadThemeTemplate"
                >
                  <app-icon :icon="FileJson" size="sm" />
                  <span>Modelo JSON</span>
                </button>
                <button
                  type="button"
                  class="px-3 py-1.5 text-xs bg-dino-500 hover:bg-dino-600 text-surface-ground font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                  title="Carregar arquivo JSON com seu tema personalizado"
                  @click="triggerFileInput"
                >
                  <app-icon :icon="Upload" size="sm" />
                  <span>Importar Tema</span>
                </button>
              </div>
            </div>

            <div
              v-if="customThemeError"
              class="flex items-center justify-between p-3 text-xs border rounded-lg bg-magma-500/10 border-magma-500/30 text-magma-400"
            >
              <span>{{ customThemeError }}</span>
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                v-for="themeItem in jurassicThemes"
                :key="themeItem.id"
                type="button"
                class="p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 relative group"
                :class="settings.theme === themeItem.id ? 'border-dino-400 bg-dino-500/10 shadow-sm' : 'border-surface-border hover:bg-surface-hover'"
                @click="setTheme(themeItem.id)"
              >
                <theme-icon :icon="themeItem.icon" size="md" />

                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-bold truncate text-bone-100">{{ themeItem.label }}</span>
                    <div class="flex items-center gap-1.5 shrink-0 ml-1">
                      <span
                        v-if="isCustomTheme(themeItem.id)"
                        class="text-[9px] px-1.5 py-0.5 rounded bg-surface-border text-fossil-300 font-mono"
                      >
                        Custom
                      </span>
                      <span
                        v-if="settings.theme === themeItem.id"
                        class="text-[10px] text-dino-400 font-semibold uppercase"
                      >
                        Ativo
                      </span>
                      <button
                        v-if="isCustomTheme(themeItem.id)"
                        type="button"
                        title="Excluir tema customizado"
                        aria-label="Excluir tema customizado"
                        class="p-0.5 text-fossil-400 hover:text-magma-400 opacity-60 hover:opacity-100 transition-opacity inline-flex items-center"
                        @click.stop="deleteCustomTheme(themeItem.id)"
                      >
                        <app-icon :icon="Trash2" size="sm" />
                      </button>
                    </div>
                  </div>
                  <p class="text-[11px] text-fossil-400 mb-2 leading-relaxed line-clamp-2">{{ themeItem.description }}</p>
                  <div class="flex items-center gap-1.5">
                    <span
                      v-for="color in themeItem.previewColors"
                      :key="color"
                      class="w-3.5 h-3.5 rounded-full border border-surface-border/50 shadow-inner"
                      :style="{ backgroundColor: color }"
                    ></span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div v-if="activeTab === 'network'" class="space-y-4">
            <div>
              <label for="default-timeout-input" class="block mb-1 text-xs font-semibold text-bone-200">Timeout Padrão (ms)</label>
              <input
                id="default-timeout-input"
                type="number"
                aria-label="Timeout Padrão em milissegundos"
                :value="settings.defaultTimeout"
                class="w-full px-3 py-2 text-xs border rounded-lg bg-surface-ground border-surface-border text-bone-100 focus:outline-none focus:border-dino-400"
                @input="setTimeoutValue(Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <div>
              <label for="default-retry-input" class="block mb-1 text-xs font-semibold text-bone-200">Tentativas de Retry Padrão</label>
              <input
                id="default-retry-input"
                type="number"
                aria-label="Tentativas de Retry Padrão"
                :value="settings.defaultRetryAttempts"
                min="0"
                max="5"
                class="w-full px-3 py-2 text-xs border rounded-lg bg-surface-ground border-surface-border text-bone-100 focus:outline-none focus:border-dino-400"
                @input="setRetryAttempts(Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <div class="flex items-center justify-between pt-2">
              <div>
                <span class="block text-xs font-semibold text-bone-200">Seguir Redirecionamentos</span>
                <span class="text-[11px] text-fossil-400">Permite que o HTTP client siga códigos 3xx automaticamente</span>
              </div>
              <button
                type="button"
                class="w-10 h-5 rounded-full p-0.5 transition-colors"
                :class="settings.followRedirects ? 'bg-dino-500' : 'bg-surface-border'"
                @click="toggleFollowRedirects"
              >
                <div
                  class="w-4 h-4 transition-transform rounded-full bg-bone-100"
                  :class="settings.followRedirects ? 'translate-x-5' : 'translate-x-0'"
                ></div>
              </button>
            </div>

            <div class="border-t border-surface-border pt-4 space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <span class="block text-xs font-semibold text-bone-200">Proxy CORS (PWA)</span>
                  <span class="text-[11px] text-fossil-400">
                    Contorna bloqueios de CORS em APIs externas quando rodando no navegador
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Ativar Proxy CORS"
                  class="w-10 h-5 rounded-full p-0.5 transition-colors"
                  :class="settings.corsProxyEnabled ? 'bg-dino-500' : 'bg-surface-border'"
                  @click="toggleCorsProxy"
                >
                  <div
                    class="w-4 h-4 transition-transform rounded-full bg-bone-100"
                    :class="settings.corsProxyEnabled ? 'translate-x-5' : 'translate-x-0'"
                  ></div>
                </button>
              </div>

              <div>
                <label for="cors-proxy-url-input" class="block mb-1 text-xs font-semibold text-bone-200">URL do Proxy CORS</label>
                <input
                  id="cors-proxy-url-input"
                  type="url"
                  aria-label="URL do Proxy CORS"
                  placeholder="https://seu-proxy.workers.dev/?url={url}"
                  :value="settings.corsProxyUrl"
                  class="w-full px-3 py-2 text-xs font-mono border rounded-lg bg-surface-ground text-bone-100 focus:outline-none"
                  :class="isCorsProxyUrlValid ? 'border-surface-border focus:border-dino-400' : 'border-magma-500 focus:border-magma-400'"
                  @input="setCorsProxyUrl(($event.target as HTMLInputElement).value)"
                />
                <p v-if="!isCorsProxyUrlValid" class="mt-1 text-[11px] text-magma-400">
                  Informe uma URL HTTP/HTTPS válida (ex: https://proxy.exemplo.com/?url={url}).
                </p>
                <p class="mt-1.5 text-[11px] text-fossil-400">
                  Aceita template <code class="text-bone-200">?url={url}</code> ou prefixo <code class="text-bone-200">https://proxy.exemplo.com/</code>. Prefira um proxy próprio (Cloudflare Worker ou <code class="text-bone-200">npx local-cors-proxy</code>) para não expor tokens a terceiros.
                </p>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'json'" class="space-y-6">
            <div>
              <label class="block mb-2 text-xs font-semibold text-bone-200">Personalizar Cores de Sintaxe</label>
              <div class="grid grid-cols-1 gap-3 p-4 border sm:grid-cols-2 bg-surface-ground/40 rounded-xl border-surface-border">
                <div
                  v-for="field in jsonColorFields"
                  :key="field.key"
                  class="flex items-center justify-between gap-3 bg-surface-panel p-2.5 rounded-lg border border-surface-border"
                >
                  <div class="flex items-center min-w-0 gap-2">
                    <span
                      class="w-3.5 h-3.5 rounded-md border border-white/20 shrink-0 shadow-sm"
                      :style="{ backgroundColor: settings.jsonTheme[field.key] }"
                    ></span>
                    <span class="text-xs truncate text-bone-200">{{ field.label }}</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] font-mono text-fossil-400 uppercase">{{ settings.jsonTheme[field.key] }}</span>
                    <input
                      type="color"
                      :aria-label="`Cor de sintaxe para ${field.label}`"
                      :value="settings.jsonTheme[field.key]"
                      class="p-0 overflow-hidden bg-transparent border rounded cursor-pointer w-7 h-7 border-surface-border"
                      @input="setJsonColor(field.key, ($event.target as HTMLInputElement).value)"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="block text-xs font-semibold text-bone-200">Pré-visualização do Editor</label>
                <span class="text-[11px] text-fossil-400">Busca com destaque (Ctrl+F) e temas de cores</span>
              </div>
              <div class="h-56 overflow-hidden border shadow-lg border-surface-border rounded-xl">
                <code-editor
                  :model-value="jsonPreviewCode"
                  :read-only="false"
                />
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'contributors'" class="space-y-5">
            <div>
              <h3 class="flex items-center gap-2 text-sm font-bold text-bone-100">
                <app-icon :icon="Users" size="md" class="text-dino-400" />
                <span>Contribuidores do Projeto</span>
              </h3>
              <p class="mt-1 text-xs text-fossil-400">
                Desenvolvido por Anderson Rodrigues com valiosas contribuições de uso e feedbacks.
              </p>
            </div>

            <div class="space-y-3">
              <div
                v-for="contributor in contributors"
                :key="contributor.id"
                class="flex items-center justify-between p-3.5 rounded-xl border border-surface-border bg-surface-ground/40 hover:bg-surface-hover/30 transition-all shadow-sm"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center p-1.5 shadow-inner shrink-0">
                    <theme-icon :icon="contributor.icon" size="md" />
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <h4 class="text-xs font-bold text-bone-100">{{ contributor.name }}</h4>
                      <span
                        v-if="contributor.role === 'Desenvolvedor'"
                        class="text-[9px] px-1.5 py-0.5 rounded bg-dino-500/20 text-dino-300 border border-dino-500/40 font-semibold"
                      >
                        Autor
                      </span>
                    </div>
                    <span class="text-[10px] text-fossil-400">{{ contributor.role }}</span>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dino-500/10 border border-dino-500/30 text-[10px] text-dino-300 font-mono">
                  <app-icon :icon="Sparkles" size="xs" />
                  <span>{{ contributor.iconName }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'shortcuts'" class="space-y-5">
            <shortcuts-section />
          </div>
        </section>
      </div>

      <footer class="flex items-center justify-between px-6 py-3 border-t border-surface-border bg-surface-ground/50">
        <div class="flex items-center gap-4">
          <button
            type="button"
            class="text-xs transition-colors text-fossil-400 hover:text-magma-400 cursor-pointer"
            @click="resetAll"
          >
            Restaurar Padrões
          </button>
          <a
            :href="issuesUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-xs text-fossil-400 hover:text-dino-300 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>Feedback / Bugs</span>
            <app-icon :icon="ExternalLink" size="xs" />
          </a>
          <span class="font-mono text-xs text-fossil-500">v{{ appVersion }} ({{ commitHash }})</span>
        </div>
        <button
          type="button"
          class="px-4 py-2 text-xs font-semibold transition-colors rounded-lg bg-dino-500 hover:bg-dino-600 text-surface-ground cursor-pointer"
          @click="close"
        >
          Concluído
        </button>
      </footer>
    </div>
  </div>
</template>
