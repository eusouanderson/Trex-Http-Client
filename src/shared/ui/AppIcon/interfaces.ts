import type { Component, ComputedRef } from 'vue';

type AppIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AppIconProps {
  icon: Component;
  size?: AppIconSize | number;
  strokeWidth?: number;
  decorative?: boolean;
  label?: string;
}

interface UseAppIconReturn {
  resolvedSize: ComputedRef<number>;
  resolvedStrokeWidth: ComputedRef<number>;
  ariaHidden: ComputedRef<'true' | undefined>;
  ariaLabel: ComputedRef<string | undefined>;
  role: ComputedRef<'img' | undefined>;
}

export type { AppIconSize, AppIconProps, UseAppIconReturn };
