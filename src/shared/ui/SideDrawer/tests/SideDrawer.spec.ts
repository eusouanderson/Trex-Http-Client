import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { Globe } from 'lucide-vue-next';
import SideDrawer from '../index.vue';

describe('SideDrawer Component', () => {
  it('should not render dialog when isOpen is false', () => {
    const wrapper = mount(SideDrawer, {
      props: {
        isOpen: false,
        title: 'Variáveis',
      },
      global: {
        stubs: {
          teleport: true,
        },
      },
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('should render title, subtitle, icon, slots, and handle close actions when open', async () => {
    const wrapper = mount(SideDrawer, {
      props: {
        isOpen: true,
        title: 'Variáveis de Ambiente',
        subtitle: 'Ambiente Local',
        icon: Globe,
        width: 'lg',
      },
      slots: {
        default: '<div data-testid="drawer-body">Conteúdo</div>',
        footer: '<div data-testid="drawer-footer">Rodapé</div>',
      },
      global: {
        stubs: {
          teleport: true,
        },
      },
    });

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.text()).toContain('Variáveis de Ambiente');
    expect(dialog.text()).toContain('Ambiente Local');
    expect(dialog.find('[data-testid="drawer-body"]').exists()).toBe(true);
    expect(dialog.find('[data-testid="drawer-footer"]').exists()).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(wrapper.emitted('close')).toHaveLength(1);

    const closeBtn = wrapper.find('button[aria-label="Fechar painel"]');
    await closeBtn.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(2);

    const backdrop = wrapper.find('[data-testid="side-drawer-backdrop"]');
    await backdrop.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(3);

    wrapper.unmount();
  });

  it('should render cleanly without optional icon, subtitle, or footer slot', () => {
    const wrapper = mount(SideDrawer, {
      props: {
        isOpen: true,
        title: 'Minimal Drawer',
      },
      slots: {
        default: '<div>Body only</div>',
      },
      global: {
        stubs: {
          teleport: true,
        },
      },
    });

    expect(wrapper.text()).toContain('Minimal Drawer');
    expect(wrapper.find('footer').exists()).toBe(false);
    wrapper.unmount();
  });
});
