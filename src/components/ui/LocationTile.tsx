import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { palette, radius, space, type } from '../../theme/tokens';

// Signature element: a warehouse location treated as an inventory plate.
// - Aisle letter as a large monospace badge (left rail)
// - Bloque / Piso as tabular coordinates
// - Stacked batch chips
// - Capacity meter as a thin horizontal line at the foot — the line IS the data

export type LocationBatchRow = {
  id: string;
  batchId?: string;
  code: string;
  qty: number;
};

type Props = {
  zone: string;          // e.g. "Calle A"
  block: string;         // e.g. "Bloque 1"
  level: string;         // e.g. "Piso 2"
  capacity?: number | null;
  used?: number;
  batches?: LocationBatchRow[];
  selected?: boolean;
  isOrigin?: boolean;
  isTargetCandidate?: boolean;
  editMode?: boolean;
  selectedChipId?: string;
  onChipPress?: (b: LocationBatchRow) => void;
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
};

function aisleLetter(zone: string) {
  // "Calle A" -> "A". Falls back to first char.
  const m = zone.match(/[A-Za-z0-9]+\s*$/);
  return (m ? m[0] : zone).slice(0, 2).toUpperCase();
}

function blockNum(block: string) {
  const m = block.match(/(\d+)\s*$/);
  return m ? m[1] : block;
}

function levelNum(level: string) {
  const m = level.match(/(\d+)\s*$/);
  return m ? m[1] : level;
}

export default function LocationTile({
  zone,
  block,
  level,
  capacity,
  used = 0,
  batches = [],
  selected,
  isOrigin,
  isTargetCandidate,
  editMode,
  selectedChipId,
  onChipPress,
  onPress,
  style,
}: Props) {
  const fillPct = capacity && capacity > 0 ? Math.min(used / capacity, 1) : 0;
  const overCap = capacity != null && used > capacity;
  const meterColor = overCap ? palette.ember : fillPct > 0.85 ? palette.amber : palette.cobalt;

  const Wrap: any = onPress ? TouchableOpacity : View;

  return (
    <Wrap
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.tile,
        selected && styles.tileSelected,
        isOrigin && styles.tileOrigin,
        isTargetCandidate && styles.tileTargetCandidate,
        style as any,
      ]}
    >
      <View style={styles.head}>
        <View style={[styles.badge, selected && styles.badgeSelected]}>
          <Text style={[styles.badgeLetter, selected && styles.badgeLetterSelected]}>
            {aisleLetter(zone)}
          </Text>
        </View>

        <View style={styles.coords}>
          <Text style={styles.coordsLabel}>{zone}</Text>
          <View style={styles.coordsRow}>
            <Text style={styles.coordsKey}>BL</Text>
            <Text style={styles.coordsVal}>{blockNum(block)}</Text>
            <View style={styles.coordsSep} />
            <Text style={styles.coordsKey}>NV</Text>
            <Text style={styles.coordsVal}>{levelNum(level)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {batches.length === 0 ? (
          <Text style={styles.empty}>Vacío</Text>
        ) : (
          batches.slice(0, 4).map(b => {
            const isChipSelected = b.id === selectedChipId;
            const chipInteractive = editMode && !!onChipPress;
            const ChipWrap: any = chipInteractive ? TouchableOpacity : View;
            return (
              <ChipWrap
                key={b.id}
                activeOpacity={0.7}
                onPress={chipInteractive ? () => onChipPress?.(b) : undefined}
                style={[
                  styles.chip,
                  chipInteractive && styles.chipInteractive,
                  isChipSelected && styles.chipSelected,
                ]}
              >
                <Text
                  style={[styles.chipCode, isChipSelected && styles.chipCodeSelected]}
                  numberOfLines={1}
                >
                  {b.code}
                </Text>
                <Text style={[styles.chipQty, isChipSelected && styles.chipQtySelected]}>
                  {b.qty}
                </Text>
              </ChipWrap>
            );
          })
        )}
        {batches.length > 4 ? (
          <Text style={styles.more}>+{batches.length - 4} más</Text>
        ) : null}
      </View>

      <View style={styles.meterFoot}>
        <View style={styles.meterRow}>
          <Text style={styles.meterLabel}>
            {capacity != null ? 'Capacidad' : 'Sin capacidad definida'}
          </Text>
          {capacity != null ? (
            <Text style={[styles.meterValue, overCap && { color: palette.ember }]}>
              {used} / {capacity}
            </Text>
          ) : null}
        </View>
        {capacity != null ? (
          <View style={styles.meterTrack}>
            <View
              style={[
                styles.meterFill,
                { width: `${Math.max(fillPct * 100, 2)}%`, backgroundColor: meterColor },
              ]}
            />
          </View>
        ) : null}
      </View>
    </Wrap>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: palette.paper,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.rail,
    padding: space.md,
    overflow: 'hidden',
  },
  tileSelected: {
    borderColor: palette.cobalt,
    backgroundColor: palette.cobaltTint,
  },
  tileOrigin: {
    borderColor: palette.cobaltDeep,
    borderWidth: 2,
    backgroundColor: palette.cobaltTint,
  },
  tileTargetCandidate: {
    borderColor: palette.cobalt,
    borderStyle: 'dashed',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.paperSunk,
    borderWidth: 1,
    borderColor: palette.rail,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSelected: {
    backgroundColor: palette.cobalt,
    borderColor: palette.cobaltDeep,
  },
  badgeLetter: {
    fontSize: type.lg,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackCode,
  },
  badgeLetterSelected: {
    color: '#FFFFFF',
  },
  coords: {
    flex: 1,
    marginLeft: space.sm,
  },
  coordsLabel: {
    fontSize: type.sm,
    color: palette.inkMute,
    fontWeight: type.medium,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
  },
  coordsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  coordsKey: {
    fontSize: type.xs,
    color: palette.inkFaint,
    fontWeight: type.semi,
    marginRight: 4,
    letterSpacing: type.trackEyebrow,
  },
  coordsVal: {
    fontSize: type.lg,
    color: palette.ink,
    fontWeight: type.bold,
    fontVariant: ['tabular-nums'],
    letterSpacing: type.trackTight,
  },
  coordsSep: {
    width: 1,
    height: 14,
    backgroundColor: palette.rail,
    marginHorizontal: space.sm,
  },
  body: {
    marginTop: space.md,
    minHeight: 64,
    gap: 4,
  },
  empty: {
    fontSize: type.sm,
    color: palette.inkFaint,
    fontStyle: 'italic',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.paperSunk,
    borderRadius: radius.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: palette.cobaltSoft,
  },
  chipInteractive: {
    borderWidth: 1,
    borderColor: palette.rail,
    borderLeftWidth: 2,
  },
  chipSelected: {
    backgroundColor: palette.cobalt,
    borderLeftColor: palette.cobaltDeep,
    borderColor: palette.cobaltDeep,
  },
  chipCode: {
    flex: 1,
    fontSize: type.sm,
    color: palette.ink,
    fontWeight: type.medium,
    letterSpacing: type.trackCode,
  },
  chipCodeSelected: {
    color: '#FFFFFF',
  },
  chipQty: {
    fontSize: type.sm,
    color: palette.inkSoft,
    fontWeight: type.semi,
    fontVariant: ['tabular-nums'],
    marginLeft: space.sm,
  },
  chipQtySelected: {
    color: '#FFFFFF',
  },
  more: {
    fontSize: type.xs,
    color: palette.inkMute,
    marginTop: 2,
  },
  meterFoot: {
    marginTop: space.md,
  },
  meterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  meterLabel: {
    fontSize: type.xs,
    color: palette.inkMute,
    fontWeight: type.medium,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
  },
  meterValue: {
    fontSize: type.xs,
    color: palette.inkSoft,
    fontWeight: type.semi,
    fontVariant: ['tabular-nums'],
  },
  meterTrack: {
    height: 2,
    backgroundColor: palette.railSoft,
    borderRadius: 1,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 1,
  },
});
