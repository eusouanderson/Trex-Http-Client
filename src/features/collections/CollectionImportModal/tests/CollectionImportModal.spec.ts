import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import CollectionImportModal from '../index.vue';

describe('CollectionImportModal Component', () => {
  it('should not render dialog when isOpen is false', () => {
    const wrapper = mount(CollectionImportModal, {
      props: {
        isOpen: false,
      },
      global: {
        stubs: {
          teleport: true,
        },
      },
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('should render import mode options and emit events on user actions', async () => {
    const wrapper = mount(CollectionImportModal, {
      props: {
        isOpen: true,
      },
      global: {
        stubs: {
          teleport: true,
        },
      },
    });

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.text()).toContain('Como deseja importar?');
    expect(dialog.text()).toContain('Importar por Pasta');
    expect(dialog.text()).toContain('Importar por Arquivo');

    const folderBtn = wrapper.find('[data-testid="import-mode-folder"]');
    await folderBtn.trigger('click');
    expect(wrapper.emitted('selectFolder')).toHaveLength(1);

    const fileBtn = wrapper.find('[data-testid="import-mode-file"]');
    await fileBtn.trigger('click');
    expect(wrapper.emitted('selectFile')).toHaveLength(1);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(wrapper.emitted('close')).toHaveLength(1);

    const closeBtn = wrapper.find('button[aria-label="Fechar modal de importação"]');
    await closeBtn.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(2);

    const backdrop = wrapper.find('[data-testid="import-modal-backdrop"]');
    await backdrop.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(3);

    wrapper.unmount();
  });
});
