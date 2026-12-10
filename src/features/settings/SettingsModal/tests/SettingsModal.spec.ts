import { flushPromises, mount } from '@vue/test-utils';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettings } from '../../use-settings';
import { useSettingsModal } from '../use-settings-modal';
import SettingsModal from '../index.vue';

describe('SettingsModal Component', () => {
  beforeAll(() => {
    if (typeof Range.prototype.getClientRects === 'undefined') {
      Range.prototype.getClientRects = (): DOMRectList => [] as unknown as DOMRectList;
      Range.prototype.getBoundingClientRect = (): DOMRect => ({
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        toJSON: (): Record<string, number> => ({
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
        }),
      });
    }
  });

  beforeEach(() => {
    const { resetSettings, openSettings } = useSettings();
    resetSettings();
    openSettings();
    const modal = useSettingsModal();
    modal.setTab('general');
  });

  it('should render modal and allow navigating to json tab', async () => {
    const wrapper = mount(SettingsModal);

    expect(wrapper.find('h2').text()).toContain('Configurações do T-Rex');
    expect(wrapper.findComponent({ name: 'TrexLogo' }).exists()).toBe(true);

    const jsonTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Editor JSON'));

    expect(jsonTabButton).toBeDefined();
    await jsonTabButton?.trigger('click');

    expect(wrapper.text()).toContain('Personalizar Cores de Sintaxe');
    expect(wrapper.text()).toContain('Pré-visualização do Editor');
  });

  it('should navigate to shortcuts tab and display shortcuts section', async () => {
    const wrapper = mount(SettingsModal);
    const shortcutsTabBtn = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Atalhos'));

    expect(shortcutsTabBtn).toBeDefined();
    await shortcutsTabBtn?.trigger('click');
    expect(wrapper.text()).toContain('Atalhos de Teclado');
  });

  it('should allow modifying a json theme color', async () => {
    const wrapper = mount(SettingsModal);

    const jsonTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Editor JSON'));
    await jsonTabButton?.trigger('click');

    const colorInput = wrapper.find('input[type="color"]');
    expect(colorInput.exists()).toBe(true);

    await colorInput.setValue('#112233');

    const { settings } = useSettings();
    expect(settings.value.jsonTheme.preset).toBe('custom');
  });

  it('should allow selecting a jurassic theme that modifies global theme and json theme', async () => {
    const wrapper = mount(SettingsModal);

    const themeTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Tema Jurássico'));
    expect(themeTabButton).toBeDefined();
    await themeTabButton?.trigger('click');

    const draculaButton = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Raptor Dracula'));
    expect(draculaButton).toBeDefined();
    await draculaButton?.trigger('click');

    const { settings } = useSettings();
    expect(settings.value.theme).toBe('raptor-dracula');
    expect(settings.value.jsonTheme.preset).toBe('raptor-dracula');
    expect(settings.value.jsonTheme.backgroundColor).toBe('#1e1d27');
  });

  it('should navigate to general tab and toggle orientation, density, and reset defaults', async () => {
    const wrapper = mount(SettingsModal);

    const generalTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Layout'));
    await generalTabButton?.trigger('click');

    const verticalBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Vertical'));
    await verticalBtn?.trigger('click');

    const horizontalBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Horizontal'));
    await horizontalBtn?.trigger('click');

    const compactBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Compacto'));
    await compactBtn?.trigger('click');

    const comfortableBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Confortável'));
    await comfortableBtn?.trigger('click');

    const { settings } = useSettings();
    expect(settings.value.orientation).toBe('horizontal');
    expect(settings.value.density).toBe('comfortable');

    const resetBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Restaurar'));
    await resetBtn?.trigger('click');
    expect(settings.value.orientation).toBe('horizontal');
  });

  it('should navigate to network tab and configure network settings', async () => {
    const wrapper = mount(SettingsModal);

    const networkTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Rede & HTTP'));
    await networkTabButton?.trigger('click');

    const numberInputs = wrapper.findAll('input[type="number"]');
    expect(numberInputs.length).toBeGreaterThanOrEqual(2);
    const timeoutInput = numberInputs[0];
    const retryInput = numberInputs[1];

    if (timeoutInput && retryInput) {
      await timeoutInput.setValue(12000);
      await retryInput.setValue(4);
    }

    const { settings } = useSettings();
    expect(settings.value.defaultTimeout).toBe(12000);
    expect(settings.value.defaultRetryAttempts).toBe(4);

    const toggleBtn = wrapper.find('button.w-10.h-5');
    if (toggleBtn.exists()) {
      await toggleBtn.trigger('click');
    }
  });

  it('should close modal when clicking header close or done buttons', async () => {
    const wrapper = mount(SettingsModal);
    const doneBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Concluído'));
    await doneBtn?.trigger('click');

    const { isOpen, openSettings } = useSettings();
    expect(isOpen.value).toBe(false);

    openSettings();
    const reopenedWrapper = mount(SettingsModal);
    const backdrop = reopenedWrapper.find('div.fixed');
    await backdrop.trigger('click');
    expect(isOpen.value).toBe(false);

    openSettings();
    const finalWrapper = mount(SettingsModal);
    const closeXBtn = finalWrapper.find('header button');
    await closeXBtn.trigger('click');
    expect(isOpen.value).toBe(false);
  });

  it('should allow triggering file upload and template download in theme tab', async () => {
    const wrapper = mount(SettingsModal);

    const themeTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Tema Jurássico'));
    await themeTabButton?.trigger('click');

    const downloadBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Modelo JSON'));
    expect(downloadBtn).toBeDefined();

    const createObjectURL = vi.fn().mockReturnValue('blob:test');
    const revokeObjectURL = vi.fn();
    window.URL.createObjectURL = createObjectURL;
    window.URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      return undefined;
    });
    await downloadBtn?.trigger('click');
    clickSpy.mockRestore();

    const uploadBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Importar Tema'));
    expect(uploadBtn).toBeDefined();

    const fileInput = wrapper.find('input[type="file"]');
    expect(fileInput.exists()).toBe(true);

    const inputClickSpy = vi.spyOn(fileInput.element as HTMLInputElement, 'click');
    await uploadBtn?.trigger('click');
    expect(inputClickSpy).toHaveBeenCalled();
    inputClickSpy.mockRestore();

    const validJson = JSON.stringify({
      id: 'custom-velociraptor-neon',
      name: 'Velociraptor Neon',
      icon: '🦖',
      description: 'Velociraptor custom',
      colors: {
        surfaceGround: '#0c1a10',
        surfacePanel: '#14291a',
        surfaceCard: '#1d3824',
        surfaceBorder: '#27472f',
        surfaceHover: '#33573c',
        accent: '#22c55e',
        accentLight: '#4ade80',
        accentBorder: '#16a34a',
      },
    });

    const file = new File([validJson], 'theme.json', { type: 'application/json' });
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: true,
    });
    await fileInput.trigger('change');
    await new Promise((r) => setTimeout(r, 60));

    const { settings } = useSettings();
    expect(settings.value.theme).toBe('custom-velociraptor-neon');
    expect(settings.value.customThemes).toHaveLength(1);

    await wrapper.vm.$nextTick();

    const deleteBtn = wrapper.find('button[title="Excluir tema customizado"]');
    if (deleteBtn.exists()) {
      await deleteBtn.trigger('click');
      expect(settings.value.customThemes).toHaveLength(0);
    }

    Object.defineProperty(fileInput.element, 'files', {
      value: [],
      writable: true,
    });
    await fileInput.trigger('change');

    const invalidFile = new File(['not valid json'], 'bad.json', { type: 'application/json' });
    Object.defineProperty(fileInput.element, 'files', {
      value: [invalidFile],
      writable: true,
    });
    await fileInput.trigger('change');
    await new Promise((r) => setTimeout(r, 100));
    await flushPromises();
    await wrapper.vm.$nextTick();

    const errorBanner = wrapper.find('.bg-magma-500\\/10');
    expect(errorBanner.exists()).toBe(true);

    const nonStringFile = new File([''], 'empty.json', { type: 'application/json' });
    const originalFileReader = window.FileReader;
    class MockFileReader {
      public onload: ((e: { target: { result: ArrayBuffer } }) => void) | null = null;
      public readAsText(): void {
        if (this.onload) {
          this.onload({ target: { result: new ArrayBuffer(0) } });
        }
      }
    }
    // @ts-expect-error mock FileReader
    window.FileReader = MockFileReader;
    Object.defineProperty(fileInput.element, 'files', {
      value: [nonStringFile],
      writable: true,
    });
    await fileInput.trigger('change');
    window.FileReader = originalFileReader;
  });

  it('should navigate to contributors tab and display contributors list with dinosaur icons', async () => {
    const wrapper = mount(SettingsModal);

    const contributorsTabBtn = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Contribuidores'));
    expect(contributorsTabBtn).toBeDefined();
    await contributorsTabBtn?.trigger('click');

    expect(wrapper.text()).toContain('Contribuidores do Projeto');
    expect(wrapper.text()).toContain('Lucas Jorge Rosa Silva');
    expect(wrapper.text()).toContain('Marcos Roberto de Sousa Kimura');
    expect(wrapper.text()).toContain('Anderson Rodrigues da Silva');
    expect(wrapper.text()).toContain('Desenvolvedor');
    expect(wrapper.text()).toContain('Autor');
    expect(wrapper.text()).toContain('Contribuidor (Uso & Feedbacks)');

    const themeIcons = wrapper.findAllComponents({ name: 'ThemeIcon' });
    expect(themeIcons.length).toBeGreaterThanOrEqual(3);
  });

  it('should render typography options in layout tab and allow changing font', async () => {
    const wrapper = mount(SettingsModal);

    expect(wrapper.text()).toContain('Tipografia da Aplicação');
    const firaCodeBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Fira Code'));
    expect(firaCodeBtn).toBeDefined();

    await firaCodeBtn?.trigger('click');
    const { settings } = useSettings();
    expect(settings.value.fontFamily).toBe('fira-code');
  });

  it('should allow navigating to environments tab and opening environment manager', async () => {
    const wrapper = mount(SettingsModal);

    const envTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Ambientes'));

    expect(envTabButton).toBeDefined();
    await envTabButton?.trigger('click');

    expect(wrapper.text()).toContain('Gerenciamento de Ambientes & Variáveis');

    const openManagerBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Gerenciar Ambientes e Variáveis'));

    expect(openManagerBtn).toBeDefined();
    await openManagerBtn?.trigger('click');

    expect(wrapper.emitted('openEnvironmentManager')).toBeDefined();
  });

  it('should allow opening environment manager from layout tab', async () => {
    const wrapper = mount(SettingsModal);

    const openManagerBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Abrir'));

    expect(openManagerBtn).toBeDefined();
    await openManagerBtn?.trigger('click');

    expect(wrapper.emitted('openEnvironmentManager')).toBeDefined();
  });

  it('should toggle panel layout between default and separated panels in layout tab', async () => {
    const wrapper = mount(SettingsModal);

    const generalTabButton = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Layout'));
    await generalTabButton?.trigger('click');

    expect(wrapper.text()).toContain('Estilo dos Painéis');
    expect(wrapper.text()).toContain('Display the workspace as separate rounded panels with consistent spacing.');

    const separatedBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Separated Panels'));
    expect(separatedBtn).toBeDefined();
    await separatedBtn?.trigger('click');

    const { settings } = useSettings();
    expect(settings.value.panelLayout).toBe('separated');

    const defaultBtn = wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Default Layout'));
    expect(defaultBtn).toBeDefined();
    await defaultBtn?.trigger('click');
    expect(settings.value.panelLayout).toBe('default');
  });

  it('should render link to github issues in general tab and footer', () => {
    const wrapper = mount(SettingsModal);

    const issuesLinks = wrapper
      .findAll('a')
      .filter((a) => a.attributes('href') === 'https://github.com/eusouanderson/Trex-Http-Client/issues');

    expect(issuesLinks.length).toBeGreaterThanOrEqual(1);
    issuesLinks.forEach((link) => {
      expect(link.attributes('target')).toBe('_blank');
      expect(link.attributes('rel')).toContain('noopener');
    });
  });

  it('should configure cors proxy toggle and url in network tab and warn on invalid url', async () => {
    const wrapper = mount(SettingsModal);

    const networkTabBtn = wrapper
      .findAll('nav button')
      .find((btn) => btn.text().includes('Rede & HTTP'));
    expect(networkTabBtn).toBeDefined();
    await networkTabBtn?.trigger('click');

    const toggleBtn = wrapper.find('button[aria-label="Ativar Proxy CORS"]');
    expect(toggleBtn.exists()).toBe(true);
    await toggleBtn.trigger('click');

    const { settings } = useSettings();
    expect(settings.value.corsProxyEnabled).toBe(true);

    const proxyInput = wrapper.find('input[aria-label="URL do Proxy CORS"]');
    expect(proxyInput.exists()).toBe(true);
    await proxyInput.setValue('ftp://invalid');
    expect(wrapper.text()).toContain('Informe uma URL HTTP/HTTPS válida');

    await proxyInput.setValue('https://proxy.dino.dev/?url={url}');
    expect(settings.value.corsProxyUrl).toBe('https://proxy.dino.dev/?url={url}');
    expect(wrapper.text()).not.toContain('Informe uma URL HTTP/HTTPS válida');
  });
});

