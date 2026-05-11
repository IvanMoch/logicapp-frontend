import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { palette, radius, space, type } from '../../theme/tokens';

type Variant = 'primary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
};

export default function HeaderAction({ label, onPress, variant = 'primary', disabled }: Props) {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[
        styles.base,
        isPrimary ? styles.primary : styles.ghost,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, isPrimary ? styles.primaryLabel : styles.ghostLabel]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  primary: {
    backgroundColor: palette.cobalt,
    borderColor: palette.cobaltDeep,
  },
  ghost: {
    backgroundColor: palette.paper,
    borderColor: palette.rail,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: type.md,
    fontWeight: type.semi,
    letterSpacing: type.trackBase,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
  ghostLabel: {
    color: palette.cobaltDeep,
  },
});
