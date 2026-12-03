import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import type { Collection } from '../../interfaces';
import { useCollections } from '../../use-collections';
import CollectionSettingsDrawer from '../index.vue';

describe('CollectionSettingsDrawer Component', () => {
  it('should not render dialog when isOpen is false', () => {
    const wrapper = mount(CollectionSettingsDrawer, {
      props: {
        isOpen: false,
        collection: null,
      },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('should render collection details, AuthEditor without inherit option, and apply batch inheritance', async () => {
    const { createCollection, addItem, collections } = useCollections();
    const col = createCollection('Coleção Bearer');
    addItem(col.id, {
      name: 'Req Sem Auth',
      type: 'request',
      auth: { type: 'none' },
    });

    const getFreshCol = (): Collection | null => collections.value.find((c) => c.id === col.id) ?? null;

    const wrapper = mount(CollectionSettingsDrawer, {
      props: {
        isOpen: true,
        collection: getFreshCol(),
      },
      global: { stubs: { teleport: true } },
    });

    expect(wrapper.text()).toContain('Configurar Coleção');

    const nameInput = wrapper.find('input[aria-label="Nome da coleção"]');
    await nameInput.setValue('Coleção Bearer v2');

    const descInput = wrapper.find('textarea[aria-label="Descrição da coleção"]');
    await descInput.setValue('Usa token compartilhado');

    const select = wrapper.find('select[aria-label="Tipo de Autenticação"]');
    const optionValues = select.findAll('option').map((o) => o.attributes('value'));
    expect(optionValues).not.toContain('inherit');

    await select.setValue('bearer');
    const tokenInput = wrapper.find('input[placeholder*="access_token"]');
    await tokenInput.setValue('shared-col-token');

    await wrapper.setProps({ collection: getFreshCol() });
    expect(getFreshCol()?.auth?.type).toBe('bearer');

    const applyAllBtn = wrapper.find('[data-testid="collection-apply-inherit-all"]');
    expect(applyAllBtn.exists()).toBe(true);
    await applyAllBtn.trigger('click');

    await wrapper.setProps({ collection: getFreshCol() });
    expect(getFreshCol()?.items[0]?.auth).toEqual({ type: 'inherit' });
    expect(wrapper.text()).toContain('Aplicado!');

    const closeBtn = wrapper.find('button[aria-label="Fechar painel"]');
    await closeBtn.trigger('click');
    expect(wrapper.emitted('close')).toBeDefined();
  });
});
