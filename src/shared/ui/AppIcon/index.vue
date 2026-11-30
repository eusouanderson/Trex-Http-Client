<script setup lang="ts">
import type { AppIconProps } from './interfaces';
import { useAppIcon } from './use-app-icon';

const props = withDefaults(defineProps<AppIconProps>(), {
  size: 'md',
  strokeWidth: 2,
  decorative: true,
  label: undefined,
});

defineOptions({ name: 'AppIcon' });

const { resolvedSize, resolvedStrokeWidth, ariaHidden, ariaLabel, role } = useAppIcon(props);
</script>

<template>
  <component
    :is="props.icon"
    :size="resolvedSize"
    :stroke-width="resolvedStrokeWidth"
    :aria-hidden="ariaHidden"
    :aria-label="ariaLabel"
    :role="role"
    class="shrink-0"
  />
</template>
