import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { beforeEach, describe, expect, it } from 'vitest';
import CollectionTree from '../../../features/collections/CollectionTree/index.vue';
import { EnvironmentSelector } from '../../../features/environments';
import { useRequest } from '../../../features/request';
import { useSettings } from '../../../features/settings';
import { resetLayoutStage } from '../use-app-layout';
import AppLayout from '../index.vue';

describe('AppLayout Component', () => {
  beforeEach(() => {
    resetLayoutStage();
    const { createTab, activeTabId, setActiveTab } = useRequest();
    if (!activeTabId.value) {
      createTab();
    } else {
      setActiveTab(activeTabId.value);
    }
  });

  it('should render AppLayout and handle sidebar toggling across three stages', async () => {
    const { updateSettings } = useSettings();
    updateSettings({ panelLayout: 'default' });

    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
    expect(wrapper.text()).toContain('T-Rex');
    expect(wrapper.findComponent({ name: 'TrexLogo' }).exists()).toBe(true);

    const toggleSidebarBtn = wrapper.find('button[title="Alternar Barra Lateral"]');
    expect(toggleSidebarBtn.exists()).toBe(true);
    expect(wrapper.find('.collection-tree-stub').exists()).toBe(true);
    expect(wrapper.find('.request-builder-stub').exists()).toBe(true);
    expect(wrapper.find('.response-viewer-stub').exists()).toBe(true);

    await toggleSidebarBtn.trigger('click');
    expect(wrapper.find('.collection-tree-stub').exists()).toBe(false);
    expect(wrapper.find('.request-builder-stub').exists()).toBe(true);
    expect(wrapper.find('.response-viewer-stub').exists()).toBe(true);

    await toggleSidebarBtn.trigger('click');
    expect(wrapper.find('.collection-tree-stub').exists()).toBe(false);
    expect(wrapper.find('.request-builder-stub').exists()).toBe(false);
    expect(wrapper.find('.response-viewer-stub').exists()).toBe(true);

    updateSettings({ panelLayout: 'separated' });
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.response-viewer-stub').exists()).toBe(true);
    updateSettings({ panelLayout: 'default' });
    await wrapper.vm.$nextTick();

    await toggleSidebarBtn.trigger('click');
    expect(wrapper.find('.collection-tree-stub').exists()).toBe(true);
    expect(wrapper.find('.request-builder-stub').exists()).toBe(true);
    expect(wrapper.find('.response-viewer-stub').exists()).toBe(true);
  });

  it('should render tabs and allow tab selection and closure', async () => {
    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: {
            template: '<div class="draggable-stub" @click="$emit(\'update:modelValue\', [])"><slot /></div>',
            emits: ['update:modelValue'],
          },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    const draggableStub = wrapper.find('.draggable-stub');
    if (draggableStub.exists()) {
      await draggableStub.trigger('click');
    }

    const tabElement = wrapper.find('div.group.relative');
    if (tabElement.exists()) {
      await tabElement.trigger('click');
    }

    const closeTabBtn = wrapper.find('button[title="Fechar aba"]');
    if (closeTabBtn.exists()) {
      await closeTabBtn.trigger('click');
    }
  });

  it('should open settings modal when settings button is clicked', async () => {
    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    const settingsBtn = wrapper.find('button[title="Configurações (Engrenagem)"]');
    expect(settingsBtn.exists()).toBe(true);
    await settingsBtn.trigger('click');
  });

  it('should render multiple tabs with diverse methods and handle child events', async () => {
    const { createTab, setActiveTab } = useRequest();
    const tabPost = createTab({ name: 'Tab Post', method: 'POST' });
    createTab({ name: 'Tab Put', method: 'PUT' });
    createTab({ name: 'Tab Delete', method: 'DELETE' });
    createTab({ name: 'Tab Patch', method: 'PATCH' });

    setActiveTab(tabPost.id);

    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: {
            template: '<div class="collection-tree-stub" @click="$emit(\'select-item\', { id: \'dino-item\', name: \'Dino\', type: \'request\' })"></div>',
            emits: ['select-item'],
          },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: {
            template: '<div class="environment-selector-stub" @click="$emit(\'open-manager\')"></div>',
            emits: ['open-manager'],
          },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    const tabs = wrapper.findAll('div.group.relative');
    expect(tabs.length).toBeGreaterThanOrEqual(2);
    await tabs[0]?.trigger('click');

    const envSelector = wrapper.findComponent(EnvironmentSelector);
    if (envSelector.exists()) {
      envSelector.vm.$emit('open-manager');
    }

    const colTree = wrapper.findComponent(CollectionTree);
    if (colTree.exists()) {
      colTree.vm.$emit('select-item', { id: 'dino-item', name: 'Dino', type: 'request' });
    }

    const globeBtn = wrapper.find('button[title*="Gerenciar Ambientes"]');
    expect(globeBtn.exists()).toBe(false);

    const settingsModal = wrapper.find('.settings-modal-stub');
    if (settingsModal.exists()) {
      await settingsModal.trigger('click');
    }
  });

  it('should not render ready status indicator in header', () => {
    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    const header = wrapper.find('header');
    expect(header.exists()).toBe(true);
    expect(header.text()).not.toContain('Pronto');
  });

  it('should apply separated panels styling when settings.panelLayout is separated', () => {
    const { updateSettings } = useSettings();
    updateSettings({ panelLayout: 'separated' });

    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
        },
      },
    });

    const workspaceArea = wrapper.find('.trex-workspace-area');
    expect(workspaceArea.classes()).toContain('p-1');
    expect(workspaceArea.classes()).toContain('gap-1');

    updateSettings({ panelLayout: 'default' });
  });

  it('should apply density class to root element according to settings.density', async () => {
    const { updateSettings } = useSettings();
    updateSettings({ density: 'compact' });

    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
          PwaUpdateNotification: { template: '<div class="pwa-update-notification-stub"></div>' },
        },
      },
    });

    expect(wrapper.classes()).toContain('density-compact');

    updateSettings({ density: 'comfortable' });
    await nextTick();
    expect(wrapper.classes()).toContain('density-comfortable');
  });

  it('should render pwa update notification component in root shell', () => {
    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
          PwaUpdateNotification: { template: '<div class="pwa-update-notification-stub"></div>' },
        },
      },
    });

    expect(wrapper.find('.pwa-update-notification-stub').exists()).toBe(true);
  });

  it('should toggle quick env vars drawer and curl drawer from discreet header buttons', async () => {
    const wrapper = mount(AppLayout, {
      global: {
        stubs: {
          Splitpanes: { template: '<div><slot /></div>' },
          Pane: { template: '<div><slot /></div>' },
          VueDraggable: { template: '<div><slot /></div>' },
          CollectionTree: { template: '<div class="collection-tree-stub"></div>' },
          RequestBuilder: { template: '<div class="request-builder-stub"></div>' },
          ResponseViewer: { template: '<div class="response-viewer-stub"></div>' },
          SettingsModal: { template: '<div class="settings-modal-stub"></div>' },
          EnvironmentSelector: { template: '<div class="environment-selector-stub"></div>' },
          EnvironmentManagerModal: { template: '<div class="environment-manager-stub"></div>' },
          EnvironmentQuickDrawer: {
            props: ['isOpen'],
            emits: ['close', 'open-manager'],
            template: '<div class="env-quick-drawer-stub" :data-open="String(isOpen)" @click="$emit(\'close\')" @dblclick="$emit(\'open-manager\')"></div>',
          },
          CurlDrawer: {
            props: ['isOpen'],
            emits: ['close'],
            template: '<div class="curl-drawer-stub" :data-open="String(isOpen)" @click="$emit(\'close\')"></div>',
          },
        },
      },
    });

    const quickEnvBtn = wrapper.find('[data-testid="quick-env-vars-button"]');
    const quickCurlBtn = wrapper.find('[data-testid="quick-curl-button"]');

    expect(quickEnvBtn.exists()).toBe(true);
    expect(quickCurlBtn.exists()).toBe(true);

    await quickEnvBtn.trigger('click');
    expect(wrapper.find('.env-quick-drawer-stub').attributes('data-open')).toBe('true');
    expect(wrapper.find('.curl-drawer-stub').attributes('data-open')).toBe('false');

    await quickCurlBtn.trigger('click');
    expect(wrapper.find('.curl-drawer-stub').attributes('data-open')).toBe('true');
    expect(wrapper.find('.env-quick-drawer-stub').attributes('data-open')).toBe('false');

    await wrapper.find('.curl-drawer-stub').trigger('click');
    expect(wrapper.find('.curl-drawer-stub').attributes('data-open')).toBe('false');

    await quickEnvBtn.trigger('click');
    await wrapper.find('.env-quick-drawer-stub').trigger('click');
    expect(wrapper.find('.env-quick-drawer-stub').attributes('data-open')).toBe('false');

    await wrapper.find('.env-quick-drawer-stub').trigger('dblclick');
  });
});

