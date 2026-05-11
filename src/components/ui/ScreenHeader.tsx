import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { palette, space, type } from '../../theme/tokens';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
};

export default function ScreenHeader({ eyebrow, title, subtitle, right, style }: Props) {
  return (
    <View style={[styles.wrap, style as any]}>
      <View style={styles.textCol}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.md,
    gap: space.md,
  },
  textCol: {
    flex: 1,
  },
  eyebrow: {
    fontSize: type.xs,
    color: palette.cobalt,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: type.xxl,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackTight,
  },
  subtitle: {
    fontSize: type.md,
    color: palette.inkSoft,
    marginTop: 4,
    lineHeight: 20,
  },
  right: {
    flexShrink: 0,
  },
});
