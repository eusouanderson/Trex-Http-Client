import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useEnvironments } from '../../use-environments';
import { useEnvironmentSelector } from '../use-environment-selector';

describe('useEnvironmentSelector', () => {
  beforeEach(() => {
    localStorage.clear();
    const { environments, deleteEnvironment, setActiveEnvironment } = useEnvironments();
    environments.value.forEach((env) => {
      deleteEnvironment(env.id);
    });
    setActiveEnvironment(null);
  });

  it('should toggle, open, and close dropdown state and compute active label', () => {
    const { createEnvironment, setActiveEnvironment } = useEnvironments();
    const env = createEnvironment('Staging');

    const selector = useEnvironmentSelector(vi.fn());
    expect(selector.isOpen.value).toBe(false);
    expect(selector.activeLabel.value).toBe('Sem Ambiente');

    selector.toggleDropdown();
    expect(selector.isOpen.value).toBe(true);

    selector.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(selector.isOpen.value).toBe(true);

    selector.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(selector.isOpen.value).toBe(false);

    selector.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(selector.isOpen.value).toBe(false);

    setActiveEnvironment(env.id);
    expect(selector.activeLabel.value).toBe('Staging');

    const el = document.createElement('div');
    const child = document.createElement('span');
    el.appendChild(child);
    document.body.appendChild(el);
    selector.setContainerRef(el);
    expect(selector.containerRef.value).toBe(el);

    selector.handleOutsideClick(new MouseEvent('mousedown'));
    expect(selector.isOpen.value).toBe(false);

    selector.toggleDropdown();
    const insideEvent = new MouseEvent('mousedown');
    Object.defineProperty(insideEvent, 'target', { value: child });
    selector.handleOutsideClick(insideEvent);
    expect(selector.isOpen.value).toBe(true);

    const outsideEvent = new MouseEvent('mousedown');
    Object.defineProperty(outsideEvent, 'target', { value: document.body });
    selector.handleOutsideClick(outsideEvent);
    expect(selector.isOpen.value).toBe(false);
    el.remove();
  });

  it('should select environment, close dropdown, and clear active environment when none selected', () => {
    const { createEnvironment } = useEnvironments();
    const env = createEnvironment('Dev');

    const mockOpen = vi.fn();
    const selector = useEnvironmentSelector(mockOpen);
    selector.toggleDropdown();
    expect(selector.isOpen.value).toBe(true);

    selector.handleSelectEnvironment(env.id);
    expect(selector.activeEnvironment.value?.id).toBe(env.id);
    expect(selector.isOpen.value).toBe(false);

    selector.toggleDropdown();
    selector.handleSelectEnvironment('none');
    expect(selector.activeEnvironment.value).toBeNull();
    expect(selector.isOpen.value).toBe(false);
  });

  it('should trigger open manager and close dropdown when selecting manage or calling openManager', () => {
    const mockOpen = vi.fn();
    const selector = useEnvironmentSelector(mockOpen);

    selector.toggleDropdown();
    selector.handleSelectEnvironment('manage');
    expect(mockOpen).toHaveBeenCalledTimes(1);
    expect(selector.isOpen.value).toBe(false);

    selector.toggleDropdown();
    selector.openManager();
    expect(mockOpen).toHaveBeenCalledTimes(2);
    expect(selector.isOpen.value).toBe(false);

    selector.closeDropdown();
    expect(selector.isOpen.value).toBe(false);
  });
});
