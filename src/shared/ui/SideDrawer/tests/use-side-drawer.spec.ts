import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useSideDrawer } from '../use-side-drawer';
import type { SideDrawerProps } from '../interfaces';

describe('useSideDrawer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should resolve panel width classes for sm, md, lg and default', () => {
    const closeSpy = vi.fn();

    expect(useSideDrawer({ isOpen: true, title: 'Default' }, closeSpy).panelWidthClass.value).toBe('max-w-md');
    expect(useSideDrawer({ isOpen: true, title: 'SM', width: 'sm' }, closeSpy).panelWidthClass.value).toBe('max-w-sm');
    expect(useSideDrawer({ isOpen: true, title: 'MD', width: 'md' }, closeSpy).panelWidthClass.value).toBe('max-w-md');
    expect(useSideDrawer({ isOpen: true, title: 'LG', width: 'lg' }, closeSpy).panelWidthClass.value).toBe('max-w-xl');
  });

  it('should resolve backdrop class based on transparentBackdrop prop', () => {
    const closeSpy = vi.fn();

    expect(useSideDrawer({ isOpen: true, title: 'Default' }, closeSpy).backdropClass.value).toBe(
      'bg-black/55 backdrop-blur-sm',
    );
    expect(
      useSideDrawer({ isOpen: true, title: 'Clear', transparentBackdrop: true }, closeSpy).backdropClass.value,
    ).toBe('bg-transparent');
  });

  it('should emit close on close() and handleBackdropClick()', () => {
    const closeSpy = vi.fn();
    const drawer = useSideDrawer({ isOpen: true, title: 'Test' }, closeSpy);

    drawer.close();
    expect(closeSpy).toHaveBeenCalledTimes(1);

    drawer.handleBackdropClick();
    expect(closeSpy).toHaveBeenCalledTimes(2);
  });

  it('should handle escape key based on isOpen and closeOnEscape', () => {
    const closeSpy = vi.fn();
    const props: SideDrawerProps = { isOpen: true, title: 'Esc Test', closeOnEscape: true };
    const drawer = useSideDrawer(props, closeSpy);

    drawer.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(closeSpy).not.toHaveBeenCalled();

    drawer.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(1);

    const closedDrawer = useSideDrawer({ isOpen: false, title: 'Closed' }, closeSpy);
    closedDrawer.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(1);

    const disabledEscDrawer = useSideDrawer({ isOpen: true, title: 'No Esc', closeOnEscape: false }, closeSpy);
    disabledEscDrawer.handleKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
