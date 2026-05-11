import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { palette, space, type, mono } from '../../theme/tokens';
import Surface from './Surface';

type Tone = 'default' | 'cobalt' | 'amber' | 'mint' | 'ember';

type Props = {
  eyebrow: string;
  value: number | string;
  caption?: string;
  tone?: Tone;
  hero?: boolean;
  style?: ViewStyle | ViewStyle[];
};

const toneInk: Record<Tone, string> = {
  default: palette.ink,
  cobalt: palette.cobaltDeep,
  amber: palette.amberInk,
  mint: palette.mintInk,
  ember: palette.emberInk,
};

export default function Stat({ eyebrow, value, caption, tone = 'default', hero = false, style }: Props) {
  return (
    <Surface variant="paper" padded={false} style={[styles.box, hero && styles.heroBox, style as any]}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text
        style={[
          styles.value,
          hero && styles.heroValue,
          { color: toneInk[tone] },
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </Surface>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingHorizontal: space.base,
    paddingVertical: space.md,
    minHeight: 92,
    justifyContent: 'space-between',
  },
  heroBox: {
    paddingVertical: space.lg,
    minHeight: 132,
  },
  eyebrow: {
    fontSize: type.xs,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    color: palette.inkMute,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: type.xxl,
    fontWeight: type.bold,
    letterSpacing: type.trackTight,
    fontVariant: ['tabular-nums'],
    marginTop: space.xs,
  },
  heroValue: {
    fontSize: type.hero,
    letterSpacing: -1,
  },
  caption: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: space.xs,
    fontVariant: ['tabular-nums'],
  },
});
