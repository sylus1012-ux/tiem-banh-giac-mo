export interface DerivedThemeVars {
  primary: string;
  primaryHover: string;
  secondary: string;
  bg: string;
  bgGradient: string;
  card: string;
  border: string;
  text: string;
  muted: string;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex) || '#d93b68';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) {
    r = c;
    g = x;
  } else if (hh < 120) {
    r = x;
    g = c;
  } else if (hh < 180) {
    g = c;
    b = x;
  } else if (hh < 240) {
    g = x;
    b = c;
  } else if (hh < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function randomHexColor(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 35);
  const l = 42 + Math.floor(Math.random() * 18);
  return hslToHex(h, s, l);
}

export function deriveCustomThemeVars(
  primaryHex: string,
  isDark: boolean,
  customBgHex?: string
): DerivedThemeVars {
  const safeHex = normalizeHex(primaryHex) || '#d93b68';
  const { h, s, l } = hexToHsl(safeHex);
  const safeBg = customBgHex ? normalizeHex(customBgHex) : null;

  if (isDark) {
    const pL = Math.min(72, Math.max(48, l));
    const pS = Math.min(92, Math.max(25, s));
    const darkS = Math.min(36, Math.max(12, Math.round(s * 0.45)));
    const primary = hslToHex(h, pS, pL);
    const primaryHover = hslToHex(h, pS, Math.min(80, pL + 7));
    const secondary = hslToHex(h, Math.min(80, Math.max(22, s)), 60);
    const bg = safeBg || hslToHex(h, darkS, 10);
    const bgGradient =
      safeBg ||
      `linear-gradient(135deg, hsl(${h}, ${darkS}%, 10%) 0%, hsl(${(h + 20) % 360}, ${darkS}%, 13%) 55%, hsl(${(h + 340) % 360}, ${darkS}%, 9%) 100%)`;
    const card = 'rgba(234, 243, 255, 0.78)';
    const border = hslToHex(h, Math.min(42, Math.max(15, Math.round(s * 0.5))), 58);
    const text = '#1e40af';
    const muted = '#1d4ed8';

    return {
      primary,
      primaryHover,
      secondary,
      bg,
      bgGradient,
      card,
      border,
      text,
      muted,
    };
  }

  const pL = Math.min(54, Math.max(24, l));
  const pS = Math.min(92, Math.max(18, s));
  const softS = Math.min(82, Math.max(16, Math.round(s * 0.85)));
  const primary = hslToHex(h, pS, pL);
  const primaryHover = hslToHex(h, pS, Math.max(18, pL - 7));
  const secondary = hslToHex(h, Math.min(88, Math.max(24, s)), 75);
  const bg = safeBg || hslToHex(h, softS, 97);
  const bgGradient =
    safeBg ||
    `linear-gradient(135deg, hsl(${h}, ${softS}%, 97%) 0%, hsl(${(h + 18) % 360}, ${softS}%, 95%) 55%, hsl(${(h + 342) % 360}, ${softS}%, 98%) 100%)`;
  const card = 'rgba(255, 255, 255, 0.78)';
  const border = hslToHex(h, Math.min(68, Math.max(18, Math.round(s * 0.72))), 85);
  const text = hslToHex(h, Math.min(34, Math.max(10, Math.round(s * 0.42))), 18);
  const muted = hslToHex(h, Math.min(28, Math.max(8, Math.round(s * 0.32))), 41);

  return {
    primary,
    primaryHover,
    secondary,
    bg,
    bgGradient,
    card,
    border,
    text,
    muted,
  };
}
