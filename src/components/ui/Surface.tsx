import React from 'react';
import { View, ViewProps, StyleSheet, ViewStyle } from 'react-native';
import { palette, radius, space } from '../../theme/tokens';

type Variant = 'paper' | 'sunk' | 'tinted';

type Props = ViewProps & {
  variant?: Variant;
  padded?: boolean;
  style?: ViewStyle | ViewStyle[];
};

export default function Surface({ variant = 'paper', padded = true, style, children, ...rest }: Props) {
  return (
    <View
      style={[
        styles.base,
        variant === 'paper' && styles.paper,
        variant === 'sunk' && styles.sunk,
        variant === 'tinted' && styles.tinted,
        padded && styles.padded,
        style as any,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
  },
  paper: {
    backgroundColor: palette.paper,
    borderColor: palette.rail,
  },
  sunk: {
    backgroundColor: palette.paperSunk,
    borderColor: palette.railSoft,
  },
  tinted: {
    backgroundColor: palette.cobaltTint,
    borderColor: 'rgba(37, 99, 176, 0.20)',
  },
  padded: {
    padding: space.base,
  },
});
