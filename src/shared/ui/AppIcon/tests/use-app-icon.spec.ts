import { describe, it, expect } from 'vitest';
import { Search } from 'lucide-vue-next';
import { useAppIcon } from '../use-app-icon';

describe('useAppIcon', () => {
  it('should resolve default size, stroke width, and decorative accessibility attributes', () => {
    const result = useAppIcon({ icon: Search });

    expect(result.resolvedSize.value).toBe(16);
    expect(result.resolvedStrokeWidth.value).toBe(2);
    expect(result.ariaHidden.value).toBe('true');
    expect(result.ariaLabel.value).toBeUndefined();
    expect(result.role.value).toBeUndefined();
  });

  it('should resolve named sizes and numeric sizes', () => {
    expect(useAppIcon({ icon: Search, size: 'xs' }).resolvedSize.value).toBe(12);
    expect(useAppIcon({ icon: Search, size: 'sm' }).resolvedSize.value).toBe(14);
    expect(useAppIcon({ icon: Search, size: 'md' }).resolvedSize.value).toBe(16);
    expect(useAppIcon({ icon: Search, size: 'lg' }).resolvedSize.value).toBe(20);
    expect(useAppIcon({ icon: Search, size: 'xl' }).resolvedSize.value).toBe(24);
    expect(useAppIcon({ icon: Search, size: 32 }).resolvedSize.value).toBe(32);
  });

  it('should expose semantic img role and aria-label when not decorative', () => {
    const result = useAppIcon({
      icon: Search,
      decorative: false,
      label: 'Buscar',
      strokeWidth: 2.5,
    });

    expect(result.resolvedStrokeWidth.value).toBe(2.5);
    expect(result.ariaHidden.value).toBeUndefined();
    expect(result.ariaLabel.value).toBe('Buscar');
    expect(result.role.value).toBe('img');
  });
});
