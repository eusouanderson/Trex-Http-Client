import type { Component, ComputedRef } from 'vue';

type SideDrawerWidth = 'sm' | 'md' | 'lg';

interface SideDrawerProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  icon?: Component;
  width?: SideDrawerWidth;
  closeOnEscape?: boolean;
  transparentBackdrop?: boolean;
}

type SideDrawerEmits = (e: 'close') => void;

interface UseSideDrawerReturn {
  panelWidthClass: ComputedRef<string>;
  backdropClass: ComputedRef<string>;
  close: () => void;
  handleBackdropClick: () => void;
  handleKeyDown: (event: KeyboardEvent) => void;
}

export type {
  SideDrawerWidth,
  SideDrawerProps,
  SideDrawerEmits,
  UseSideDrawerReturn,
};
