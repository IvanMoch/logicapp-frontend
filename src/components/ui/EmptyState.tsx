import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { palette, radius, space, type } from '../../theme/tokens';

type Props = {
  title: string;
  hint?: string;
  action?: React.ReactNode;
};

export default function EmptyState({ title, hint, action }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.frame}>
        <Text style={styles.title}>{title}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        {action ? <View style={styles.action}>{action}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingVertical: space.xxl,
  },
  frame: {
    borderWidth: 1,
    borderColor: palette.rail,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    paddingVertical: space.xxl,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    backgroundColor: palette.paper,
  },
  title: {
    fontSize: type.lg,
    fontWeight: type.semi,
    color: palette.ink,
    textAlign: 'center',
  },
  hint: {
    fontSize: type.md,
    color: palette.inkMute,
    marginTop: space.sm,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  action: {
    marginTop: space.base,
  },
});
