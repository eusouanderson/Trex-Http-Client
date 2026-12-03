import { describe, it, expect, beforeEach } from 'vitest';
import { useCollections } from '../../../features/collections';
import { useSettings } from '../../../features/settings';
import { useAppLayout, resetLayoutStage } from '../use-app-layout';

describe('useAppLayout', () => {
  beforeEach(() => {
    resetLayoutStage();
    const layout = useAppLayout();
    layout.setSidebarTab('collections');
  });

  it('should cycle layout stages on toggleSidebar', () => {
    const layout = useAppLayout();

    expect(layout.layoutStage.value).toBe('full');
    expect(layout.isSidebarOpen.value).toBe(true);
    expect(layout.isRequestBuilderOpen.value).toBe(true);

    layout.toggleSidebar();
    expect(layout.layoutStage.value).toBe('compact');
    expect(layout.isSidebarOpen.value).toBe(false);
    expect(layout.isRequestBuilderOpen.value).toBe(true);

    layout.toggleSidebar();
    expect(layout.layoutStage.value).toBe('focus');
    expect(layout.isSidebarOpen.value).toBe(false);
    expect(layout.isRequestBuilderOpen.value).toBe(false);

    layout.toggleSidebar();
    expect(layout.layoutStage.value).toBe('full');
    expect(layout.isSidebarOpen.value).toBe(true);
    expect(layout.isRequestBuilderOpen.value).toBe(true);
  });

  it('should allow setting layoutStage directly', () => {
    const layout = useAppLayout();

    layout.setLayoutStage('compact');
    expect(layout.layoutStage.value).toBe('compact');

    layout.setLayoutStage('focus');
    expect(layout.layoutStage.value).toBe('focus');

    layout.setLayoutStage('full');
    expect(layout.layoutStage.value).toBe('full');
  });

  it('should switch sidebar tabs between collections and history', () => {
    const layout = useAppLayout();

    layout.setSidebarTab('history');
    expect(layout.activeSidebarTab.value).toBe('history');
    layout.setSidebarTab('collections');
    expect(layout.activeSidebarTab.value).toBe('collections');
  });

  it('should open settings when requested', () => {
    const layout = useAppLayout();

    layout.openSettings();
    expect(layout.isSettingsOpen.value).toBe(true);
    layout.closeSettings();
    expect(layout.isSettingsOpen.value).toBe(false);
  });

  it('should synchronize collection selectedItemId when selectTab is called', () => {
    const layout = useAppLayout();
    const { selectedItemId } = useCollections();

    layout.selectTab('req-dino-2');
    expect(layout.activeTabId.value).toBe('req-dino-2');
    expect(selectedItemId.value).toBe('req-dino-2');
  });

  it('should update collection selectedItemId when closing tab and clear when empty', () => {
    const layout = useAppLayout();
    const { selectedItemId } = useCollections();

    layout.selectTab('req-dino-2');
    expect(selectedItemId.value).toBe('req-dino-2');

    while (layout.tabs.value.length > 0) {
      const first = layout.tabs.value[0];
      if (!first) break;
      layout.closeTab(first.id);
    }

    expect(layout.activeTabId.value).toBe('');
    expect(selectedItemId.value).toBeNull();
  });

  it('should synchronize selectedItemId to remaining tab when one of multiple tabs is closed', () => {
    const layout = useAppLayout();
    const { selectedItemId } = useCollections();

    layout.addNewTab();
    layout.addNewTab();
    expect(layout.tabs.value.length).toBeGreaterThanOrEqual(2);

    const firstTab = layout.tabs.value[0];
    const secondTab = layout.tabs.value[1];
    expect(firstTab).toBeDefined();
    expect(secondTab).toBeDefined();

    if (firstTab && secondTab) {
      layout.selectTab(firstTab.id);
      expect(layout.activeTabId.value).toBe(firstTab.id);
      layout.closeTab(firstTab.id);
      expect(layout.activeTabId.value.length).toBeGreaterThan(0);
      expect(selectedItemId.value).toBe(layout.activeTabId.value);
    }
  });

  it('should handle adding new tab and toggling environment manager', () => {
    const layout = useAppLayout();

    layout.addNewTab();
    expect(layout.tabs.value.length).toBeGreaterThan(0);

    layout.openEnvironmentManager();
    expect(layout.isEnvironmentManagerOpen.value).toBe(true);

    layout.closeEnvironmentManager();
    expect(layout.isEnvironmentManagerOpen.value).toBe(false);
  });

  it('should handle item selection from collection tree for new and existing items', () => {
    const layout = useAppLayout();

    layout.handleSelectItem({
      id: 'custom-item-1',
      name: 'Custom Item 1',
      type: 'request',
      method: 'POST',
      url: 'https://api.dino.dev/items',
      headers: { 'X-Custom': 'val' },
      params: { page: '1' },
      body: '{"dino": true}',
    });

    expect(layout.tabs.value.some((t) => t.id === 'custom-item-1')).toBe(true);

    layout.handleSelectItem({
      id: 'custom-item-1',
      name: 'Custom Item 1',
      type: 'request',
    });

    layout.handleSelectItem({
      id: 'custom-item-2',
      name: 'Custom Item 2',
      type: 'request',
      auth: { type: 'bearer', token: 'saved-token', prefix: 'Bearer', enabled: true },
    });

    const openedTab2 = layout.tabs.value.find((t) => t.id === 'custom-item-2');
    expect(openedTab2?.auth?.type).toBe('bearer');

    const { collections } = useCollections();
    const realItem = collections.value[0]?.items[0];
    if (realItem) {
      layout.handleSelectItem(realItem);
      expect(layout.tabs.value.some((t) => t.id === realItem.id)).toBe(true);
      const realTab = layout.tabs.value.find((t) => t.id === realItem.id);
      expect(realTab?.auth).toEqual({ type: 'inherit' });
    }

    const detachedTab = layout.tabs.value.find((t) => t.id === 'custom-item-1');
    expect(detachedTab?.auth).toEqual({ type: 'none' });
  });

  it('should compute customThemeStyles when a custom theme is selected', () => {
    const layout = useAppLayout();
    const { addCustomTheme, updateSettings, resetSettings } = useSettings();

    resetSettings();
    expect(layout.customThemeStyles.value).toEqual({});

    addCustomTheme({
      id: 'custom-layout-test',
      name: 'Custom Layout Test',
      icon: '🎨',
      description: 'Desc',
      previewColors: ['#123456'],
      colors: {
        surfaceGround: '#112233',
        surfacePanel: '#223344',
        surfaceCard: '#334455',
        surfaceBorder: '#445566',
        surfaceHover: '#556677',
        accent: '#667788',
        accentLight: '#778899',
        accentBorder: '#8899aa',
      },
      jsonTheme: {
        backgroundColor: '#112233',
        keyColor: '#667788',
        stringColor: '#fcd34d',
        numberColor: '#60a5fa',
        booleanColor: '#f87171',
        nullColor: '#938d82',
        bracketColor: '#cdbca4',
      },
    });

    updateSettings({ theme: 'custom-layout-test' });
    expect(layout.customThemeStyles.value['--color-surface-ground-rgb']).toBeDefined();
    expect(layout.customThemeStyles.value['--color-accent-rgb']).toBeDefined();
    expect(document.documentElement.classList.contains('theme-custom-layout-test')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--color-surface-ground-rgb')).toBe('17 34 51');

    updateSettings({ theme: 'brachiosaurus-light', density: 'compact' });
    expect(document.documentElement.classList.contains('theme-brachiosaurus-light')).toBe(true);
    expect(document.documentElement.classList.contains('density-compact')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--color-surface-ground-rgb')).toBe('');

    resetSettings();
    expect(layout.customThemeStyles.value).toEqual({});
    expect(document.documentElement.classList.contains('theme-dino')).toBe(true);
  });

  it('manages command palette and environment manager events', () => {
    const layout = useAppLayout();
    expect(layout.isEnvironmentManagerOpen.value).toBe(false);

    layout.openEnvironmentManager();
    expect(layout.isEnvironmentManagerOpen.value).toBe(true);

    layout.closeEnvironmentManager();
    expect(layout.isEnvironmentManagerOpen.value).toBe(false);

    window.dispatchEvent(new CustomEvent('trex:open-environment-manager'));
    expect(layout.isEnvironmentManagerOpen.value).toBe(true);

    expect(layout.isCommandPaletteOpen.value).toBe(false);
    layout.closeCommandPalette();
    expect(layout.isCommandPaletteOpen.value).toBe(false);
  });

  it('should toggle env quick drawer and curl drawer mutually exclusively', () => {
    const layout = useAppLayout();

    expect(layout.isEnvQuickDrawerOpen.value).toBe(false);
    expect(layout.isCurlDrawerOpen.value).toBe(false);

    layout.toggleEnvQuickDrawer();
    expect(layout.isEnvQuickDrawerOpen.value).toBe(true);
    expect(layout.isCurlDrawerOpen.value).toBe(false);

    layout.toggleCurlDrawer();
    expect(layout.isCurlDrawerOpen.value).toBe(true);
    expect(layout.isEnvQuickDrawerOpen.value).toBe(false);

    layout.toggleEnvQuickDrawer();
    expect(layout.isEnvQuickDrawerOpen.value).toBe(true);
    expect(layout.isCurlDrawerOpen.value).toBe(false);

    layout.closeEnvQuickDrawer();
    expect(layout.isEnvQuickDrawerOpen.value).toBe(false);

    layout.toggleCurlDrawer();
    expect(layout.isCurlDrawerOpen.value).toBe(true);
    layout.closeCurlDrawer();
    expect(layout.isCurlDrawerOpen.value).toBe(false);

    layout.toggleCurlDrawer();
    layout.openEnvironmentManager();
    expect(layout.isCurlDrawerOpen.value).toBe(false);
    expect(layout.isEnvQuickDrawerOpen.value).toBe(false);
    expect(layout.isEnvironmentManagerOpen.value).toBe(true);
  });
});
