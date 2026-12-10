import type { CustomTheme, CustomThemeColors } from './interfaces';

class ThemeStyleService {
  private appliedCustomCssKeys: string[] = [];

  public readonly hexToRgb = (input: string): string => {
    const trimmed = input.trim();
    if (/^\d+\s+\d+\s+\d+$/.test(trimmed)) {
      return trimmed;
    }

    const rgbMatch = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(trimmed);
    if (
      rgbMatch !== null &&
      typeof rgbMatch[1] === 'string' &&
      typeof rgbMatch[2] === 'string' &&
      typeof rgbMatch[3] === 'string'
    ) {
      return `${rgbMatch[1]} ${rgbMatch[2]} ${rgbMatch[3]}`;
    }

    let hex = trimmed.replace('#', '');
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }

    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
        return `${r.toString()} ${g.toString()} ${b.toString()}`;
      }
    }

    return '20 19 17';
  };

  public readonly isLightColor = (input: string): boolean => {
    const rgbStr = this.hexToRgb(input);
    const [r = 0, g = 0, b = 0] = rgbStr.split(' ').map((n) => Number.parseInt(n, 10));
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55;
  };

  public readonly colorsToCssVariables = (
    colors: CustomThemeColors,
  ): Record<string, string> => {
    const isLight = this.isLightColor(colors.surfaceGround);
    const defaultTextMain = isLight ? '#0f172a' : '#faf8f5';
    const defaultTextMuted = isLight ? '#64748b' : '#b3afa6';

    return {
      '--color-surface-ground-rgb': this.hexToRgb(colors.surfaceGround),
      '--color-surface-panel-rgb': this.hexToRgb(colors.surfacePanel),
      '--color-surface-card-rgb': this.hexToRgb(colors.surfaceCard),
      '--color-surface-border-rgb': this.hexToRgb(colors.surfaceBorder),
      '--color-surface-hover-rgb': this.hexToRgb(colors.surfaceHover),
      '--color-accent-rgb': this.hexToRgb(colors.accent),
      '--color-accent-light-rgb': this.hexToRgb(colors.accentLight),
      '--color-accent-border-rgb': this.hexToRgb(colors.accentBorder),
      '--color-text-main-rgb': this.hexToRgb(colors.textMain ?? defaultTextMain),
      '--color-text-muted-rgb': this.hexToRgb(colors.textMuted ?? defaultTextMuted),
    };
  };

  public readonly getThemeStyle = (
    customTheme: CustomTheme,
  ): Record<string, string> => {
    return this.colorsToCssVariables(customTheme.colors);
  };

  public readonly syncDocumentTheme = (
    theme: string,
    density: string,
    customStyles: Record<string, string>,
    targetDocument: Document | null = document,
  ): void => {
    if (!targetDocument) {
      return;
    }

    const root = targetDocument.documentElement;
    const classesToRemove = Array.from(root.classList).filter(
      (className) => className.startsWith('theme-') || className.startsWith('density-'),
    );
    if (classesToRemove.length > 0) {
      root.classList.remove(...classesToRemove);
    }
    root.classList.add(`theme-${theme}`, `density-${density}`);

    for (const key of this.appliedCustomCssKeys) {
      root.style.removeProperty(key);
    }

    const entries = Object.entries(customStyles);
    for (const [key, value] of entries) {
      root.style.setProperty(key, value);
    }
    this.appliedCustomCssKeys = entries.map(([key]) => key);
  };
}

export { ThemeStyleService };
