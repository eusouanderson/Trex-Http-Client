import { computed } from 'vue';
import type { AppIconProps, AppIconSize, UseAppIconReturn } from './interfaces';

const SIZE_MAP: Record<AppIconSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
};

const useAppIcon = (props: AppIconProps): UseAppIconReturn => {
  const resolvedSize = computed<number>(() => {
    if (typeof props.size === 'number') {
      return props.size;
    }
    return SIZE_MAP[props.size ?? 'md'];
  });

  const resolvedStrokeWidth = computed<number>(() => {
    return props.strokeWidth ?? 2;
  });

  const isDecorative = computed<boolean>(() => {
    return props.decorative !== false;
  });

  const ariaHidden = computed<'true' | undefined>(() => {
    return isDecorative.value ? 'true' : undefined;
  });

  const ariaLabel = computed<string | undefined>(() => {
    return isDecorative.value ? undefined : props.label;
  });

  const role = computed<'img' | undefined>(() => {
    return isDecorative.value ? undefined : 'img';
  });

  return {
    resolvedSize,
    resolvedStrokeWidth,
    ariaHidden,
    ariaLabel,
    role,
  };
};

export { useAppIcon };
