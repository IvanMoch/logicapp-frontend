import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { palette, space, type } from '../../theme/tokens';

type Props = {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
};

export default function Field({ label, required, hint, children, style }: Props) {
  return (
    <View style={[styles.wrap, style as any]}>
      <View style={styles.head}>
        <Text style={styles.label}>{label}</Text>
        {required ? <Text style={styles.required}>obligatorio</Text> : null}
      </View>
      {children}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: space.base,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space.xs + 2,
  },
  label: {
    fontSize: type.xs,
    fontWeight: type.bold,
    letterSpacing: type.trackEyebrow,
    color: palette.inkSoft,
    textTransform: 'uppercase',
  },
  required: {
    fontSize: type.xs,
    color: palette.inkFaint,
    fontStyle: 'italic',
    letterSpacing: 0.2,
  },
  hint: {
    fontSize: type.xs,
    color: palette.inkMute,
    marginTop: space.xs,
    lineHeight: 16,
  },
});
