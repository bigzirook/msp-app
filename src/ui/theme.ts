// Design tokens + theme provider for the MSP Field app.
//
// Everything visual flows from here: a semantic, dual-scheme colour set,
// an 8px spacing grid, radius/typography/elevation scales, and a
// ThemeProvider that follows the device light/dark setting.
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, Platform, TextStyle } from 'react-native';

// --- Colours -----------------------------------------------------------------
// Semantic roles (not raw hues) so screens never reach for a literal.
export type ColorTokens = {
  bg: string;
  card: string;
  cardElevated: string;
  border: string;
  borderSubtle: string;

  text: string;
  textMuted: string;
  textSubtle: string;
  onPrimary: string;

  primary: string;
  primaryTint: string;
  success: string;
  successTint: string;
  danger: string;
  dangerTint: string;
  warning: string;
  warningTint: string;
  info: string;
  infoTint: string;
};

export const lightColors: ColorTokens = {
  bg: '#F4F6FB',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  border: '#E2E8F0',
  borderSubtle: '#EDF1F7',

  text: '#161B26',
  textMuted: '#5B6472',
  textSubtle: '#8A93A3',
  onPrimary: '#FFFFFF',

  primary: '#5A67D8',
  primaryTint: '#ECEEFB',
  success: '#2F9E64',
  successTint: '#E3F5EB',
  danger: '#E24C4C',
  dangerTint: '#FBE9E9',
  warning: '#D68A1E',
  warningTint: '#FBF1DE',
  info: '#3182CE',
  infoTint: '#E4F0FB',
};

export const darkColors: ColorTokens = {
  bg: '#0F1420',
  card: '#1A2130',
  cardElevated: '#212A3B',
  border: '#2C3648',
  borderSubtle: '#232C3D',

  text: '#EDF1F8',
  textMuted: '#9AA4B4',
  textSubtle: '#6C7688',
  onPrimary: '#FFFFFF',

  primary: '#8A94F0',
  primaryTint: '#242C46',
  success: '#4FB985',
  successTint: '#18332A',
  danger: '#F07171',
  dangerTint: '#3A2224',
  warning: '#E5A94B',
  warningTint: '#382C1A',
  info: '#63A7E4',
  infoTint: '#17293C',
};

// --- Spacing (8px grid) ------------------------------------------------------
export const spacing = (n: number) => n * 8;

// --- Radius ------------------------------------------------------------------
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

// --- Typography --------------------------------------------------------------
export type TypeToken = Pick<TextStyle, 'fontSize' | 'fontWeight' | 'lineHeight'>;
export const typography = {
  display: { fontSize: 30, fontWeight: '700', lineHeight: 36 },
  title: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  heading: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 22 },
  label: { fontSize: 14, fontWeight: '500', lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
} satisfies Record<string, TypeToken>;

// --- Elevation ---------------------------------------------------------------
// Subtle shadows in light mode; near-flat in dark (shadows read poorly there).
export type ElevationLevel = 'sm' | 'md';
export function makeElevation(scheme: 'light' | 'dark') {
  if (scheme === 'dark') {
    return {
      sm: { elevation: 0 },
      md: { elevation: 0 },
    } as const;
  }
  return {
    sm: {
      shadowColor: '#1B2A4A',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    md: {
      shadowColor: '#1B2A4A',
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
    },
  } as const;
}

// --- Theme context -----------------------------------------------------------
export type Theme = {
  scheme: 'light' | 'dark';
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: ReturnType<typeof makeElevation>;
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const scheme: 'light' | 'dark' = system === 'dark' ? 'dark' : 'light';

  const value = useMemo<Theme>(
    () => ({
      scheme,
      colors: scheme === 'dark' ? darkColors : lightColors,
      spacing,
      radius,
      typography,
      elevation: makeElevation(scheme),
    }),
    [scheme],
  );

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Fallback so a component rendered outside the provider still works.
    return {
      scheme: 'light',
      colors: lightColors,
      spacing,
      radius,
      typography,
      elevation: makeElevation('light'),
    };
  }
  return ctx;
}

// Backwards-compatible static export (light palette). Prefer useTheme() so
// components react to dark mode; this remains for any incidental import.
export const colors = lightColors;

// A small monospace-ish family for coordinates, per platform.
export const monoFont = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
