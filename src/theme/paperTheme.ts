import { MD3LightTheme } from 'react-native-paper';
import { palette, radius } from './tokens';

export const paperTheme = {
  ...MD3LightTheme,
  roundness: radius.sm,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.cobalt,
    onPrimary: '#FFFFFF',
    primaryContainer: palette.cobaltTint,
    onPrimaryContainer: palette.cobaltDeep,
    secondary: palette.inkSoft,
    onSecondary: '#FFFFFF',
    secondaryContainer: palette.paperSunk,
    onSecondaryContainer: palette.ink,
    tertiary: palette.amber,
    onTertiary: '#FFFFFF',
    background: palette.frost,
    onBackground: palette.ink,
    surface: palette.paper,
    onSurface: palette.ink,
    surfaceVariant: palette.paperSunk,
    onSurfaceVariant: palette.inkSoft,
    surfaceDisabled: palette.paperSunk,
    onSurfaceDisabled: palette.inkFaint,
    outline: palette.rail,
    outlineVariant: palette.railSoft,
    error: palette.ember,
    onError: '#FFFFFF',
    errorContainer: palette.emberTint,
    onErrorContainer: palette.emberInk,
    elevation: {
      level0: 'transparent',
      level1: palette.paper,
      level2: palette.paper,
      level3: palette.paperRaised,
      level4: palette.paperRaised,
      level5: palette.paperRaised,
    },
  },
};

export const navigationTheme = {
  dark: false,
  colors: {
    primary: palette.cobalt,
    background: palette.frost,
    card: palette.paper,
    text: palette.ink,
    border: palette.rail,
    notification: palette.amber,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' as const },
    medium: { fontFamily: 'System', fontWeight: '500' as const },
    bold: { fontFamily: 'System', fontWeight: '700' as const },
    heavy: { fontFamily: 'System', fontWeight: '700' as const },
  },
};
