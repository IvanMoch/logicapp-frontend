import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useMovementsStore, Movement } from '../store/movementsStore';
import { useBatchesStore, Batch } from '../store/batchesStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { openMovementPdf } from '../api/pdf';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import HeaderAction from '../components/ui/HeaderAction';
import EmptyState from '../components/ui/EmptyState';

type BatchesStackParamList = {
  BatchesList: undefined;
  MovementForm: undefined;
  BatchForm: undefined;
};

type NavigationProp = NativeStackNavigationProp<BatchesStackParamList, 'BatchesList'>;

type Tab = 'movements' | 'batches';

export default function BatchesScreen() {
  const { movements, loading: loadingM, fetchMovements } = useMovementsStore();
  const { batches, loading: loadingB, fetchBatches } = useBatchesStore();
  const [view, setView] = useState<Tab>('movements');
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    fetchMovements();
    fetchBatches();
  }, []);

  const openPdf = (id: string) => {
    openMovementPdf(id);
  };

  const renderMovement = ({ item, index }: { item: Movement; index: number }) => {
    const isInput = item.type === 'IN';
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => openPdf(item.id)}
        style={[styles.row, index === 0 && styles.firstRow]}
      >
        <View
          style={[
            styles.flowMark,
            isInput ? styles.flowIn : styles.flowOut,
          ]}
        >
          <Text style={[styles.flowGlyph, isInput ? styles.flowInText : styles.flowOutText]}>
            {isInput ? '↓' : '↑'}
          </Text>
        </View>
        <View style={styles.movMain}>
          <Text style={styles.movKind}>
            {isInput ? 'Entrada' : 'Salida'}
          </Text>
          <Text style={styles.movDate}>
            {new Date(item.date).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}
            {'  ·  '}
            {item.details.length} {item.details.length === 1 ? 'lote' : 'lotes'}
          </Text>
        </View>
        <View style={styles.pdfChip}>
          <Text style={styles.pdfChipText}>PDF</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderBatch = ({ item, index }: { item: Batch; index: number }) => (
    <View style={[styles.row, index === 0 && styles.firstRow]}>
      <View style={styles.batchMark}>
        <Text style={styles.batchMarkText}>{item.batchCode.slice(0, 3).toUpperCase()}</Text>
      </View>
      <View style={styles.movMain}>
        <Text style={styles.batchCode}>{item.batchCode}</Text>
        <Text style={styles.batchProd} numberOfLines={1}>{item.product?.name ?? '—'}</Text>
      </View>
      <View style={styles.qtyCol}>
        <Text style={styles.qtyLabel}>STOCK</Text>
        <Text style={styles.qtyVal}>{item.currentQuantity}</Text>
      </View>
    </View>
  );

  const isLoading = loadingM || loadingB;
  const isEmpty =
    (view === 'movements' && movements.length === 0) ||
    (view === 'batches' && batches.length === 0);

  return (
    <View style={styles.container}>
      <ScreenHeader
        eyebrow={view === 'movements' ? 'Flujo' : 'Inventario'}
        title={view === 'movements' ? 'Movimientos' : 'Stock por lotes'}
        subtitle={
          view === 'movements'
            ? 'Entradas y salidas registradas. Toca un movimiento para ver su comprobante.'
            : 'Stock actual desglosado por código de lote.'
        }
        right={
          <HeaderAction
            label={view === 'movements' ? '+ Movimiento' : '+ Lote'}
            onPress={() => navigation.navigate(view === 'movements' ? 'MovementForm' : 'BatchForm')}
          />
        }
      />

      {/* Custom segmented switch — replaces Paper SegmentedButtons for token consistency */}
      <View style={styles.segmentWrap}>
        <View style={styles.segment}>
          <SegmentTab
            label="Transacciones"
            active={view === 'movements'}
            onPress={() => setView('movements')}
            count={movements.length}
          />
          <SegmentTab
            label="Stock por lote"
            active={view === 'batches'}
            onPress={() => setView('batches')}
            count={batches.length}
          />
        </View>
      </View>

      {isLoading && isEmpty ? (
        <ActivityIndicator style={styles.loader} size="large" color={palette.cobalt} />
      ) : isEmpty ? (
        <EmptyState
          title={view === 'movements' ? 'Aún no hay movimientos' : 'Aún no hay lotes'}
          hint={
            view === 'movements'
              ? 'Registra una entrada o salida para empezar a generar comprobantes.'
              : 'Registra un lote para asociarlo a un producto y a una ubicación.'
          }
        />
      ) : view === 'movements' ? (
        <FlatList
          data={movements}
          keyExtractor={i => i.id}
          renderItem={renderMovement}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={batches}
          keyExtractor={i => i.id}
          renderItem={renderBatch}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

function SegmentTab({
  label,
  active,
  count,
  onPress,
}: {
  label: string;
  active: boolean;
  count: number;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[segStyles.tab, active && segStyles.tabActive]}>
      <Text style={[segStyles.label, active && segStyles.labelActive]}>{label}</Text>
      <View style={[segStyles.countBox, active && segStyles.countBoxActive]}>
        <Text style={[segStyles.countText, active && segStyles.countTextActive]}>{count}</Text>
      </View>
    </TouchableOpacity>
  );
}

const segStyles = StyleSheet.create({
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.sm + 2,
    gap: space.sm,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.rail,
  },
  label: {
    fontSize: type.md,
    color: palette.inkMute,
    fontWeight: type.medium,
  },
  labelActive: {
    color: palette.ink,
    fontWeight: type.semi,
  },
  countBox: {
    minWidth: 24,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.xs,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  countBoxActive: {
    backgroundColor: palette.cobaltTint,
  },
  countText: {
    fontSize: type.xs,
    fontWeight: type.bold,
    color: palette.inkFaint,
    fontVariant: ['tabular-nums'],
  },
  countTextActive: {
    color: palette.cobaltDeep,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.frost,
  },
  loader: {
    marginTop: space.xxxl,
  },
  segmentWrap: {
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: palette.paperSunk,
    borderRadius: radius.sm + 2,
    padding: 4,
    gap: 4,
  },
  listContent: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.rail,
    borderTopWidth: 0,
    paddingHorizontal: space.base,
    paddingVertical: space.md,
    gap: space.md,
  },
  firstRow: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  flowMark: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  flowIn: {
    backgroundColor: palette.mintTint,
    borderColor: 'rgba(31, 122, 90, 0.25)',
  },
  flowOut: {
    backgroundColor: palette.cobaltTint,
    borderColor: 'rgba(37, 99, 176, 0.22)',
  },
  flowGlyph: {
    fontSize: 18,
    fontWeight: type.bold,
    lineHeight: 18,
  },
  flowInText: {
    color: palette.mintInk,
  },
  flowOutText: {
    color: palette.cobaltDeep,
  },
  movMain: {
    flex: 1,
  },
  movKind: {
    fontSize: type.md,
    fontWeight: type.semi,
    color: palette.ink,
  },
  movDate: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  pdfChip: {
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.xs,
    backgroundColor: palette.paperSunk,
    borderWidth: 1,
    borderColor: palette.rail,
  },
  pdfChipText: {
    fontSize: type.xs,
    fontWeight: type.bold,
    color: palette.inkSoft,
    letterSpacing: type.trackEyebrow,
  },
  batchMark: {
    width: 44,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.paperSunk,
    borderWidth: 1,
    borderColor: palette.rail,
  },
  batchMarkText: {
    fontSize: type.sm,
    fontWeight: type.bold,
    color: palette.inkSoft,
    letterSpacing: type.trackCode,
  },
  batchCode: {
    fontSize: type.md,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackCode,
  },
  batchProd: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
  },
  qtyCol: {
    alignItems: 'flex-end',
  },
  qtyLabel: {
    fontSize: type.xs,
    color: palette.inkMute,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
  },
  qtyVal: {
    fontSize: type.lg,
    color: palette.cobaltDeep,
    fontWeight: type.bold,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
    letterSpacing: type.trackTight,
  },
});
