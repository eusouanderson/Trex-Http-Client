import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { Search } from 'lucide-vue-next';
import AppIcon from '../index.vue';

describe('AppIcon Component', () => {
  it('should render Lucide icon with default props and aria-hidden', () => {
    const wrapper = mount(AppIcon, {
      props: {
        icon: Search,
      },
    });

    const svg = wrapper.find('svg');
    expect(svg.exists()).toBe(true);
    expect(svg.attributes('width')).toBe('16');
    expect(svg.attributes('height')).toBe('16');
    expect(svg.attributes('stroke-width')).toBe('2');
    expect(svg.attributes('aria-hidden')).toBe('true');
  });

  it('should render with custom size and semantic label when decorative is false', () => {
    const wrapper = mount(AppIcon, {
      props: {
        icon: Search,
        size: 'lg',
        decorative: false,
        label: 'Pesquisar',
      },
    });

    const svg = wrapper.find('svg');
    expect(svg.attributes('width')).toBe('20');
    expect(svg.attributes('role')).toBe('img');
    expect(svg.attributes('aria-label')).toBe('Pesquisar');
    expect(svg.attributes('aria-hidden')).toBeUndefined();
  });
});
