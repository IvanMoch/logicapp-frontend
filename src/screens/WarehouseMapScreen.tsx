import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';
import { Button, Dialog, Portal, TextInput } from 'react-native-paper';
import { useBatchesStore, Batch } from '../store/batchesStore';
import { useLocationsStore, Location } from '../store/locationsStore';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import LocationTile, { LocationBatchRow } from '../components/ui/LocationTile';
import HeaderAction from '../components/ui/HeaderAction';
import EmptyState from '../components/ui/EmptyState';

type SourceSel = {
  batchLocationId: string;
  batchId: string;
  fromLocationId: string;
  fromLabel: string;
  batchCode: string;
  productName: string;
  available: number;
};

export default function WarehouseMapScreen() {
  const { batches, fetchBatches } = useBatchesStore();
  const { locations, fetchLocations, assignBatch, moveBatch, createLocation } = useLocationsStore();

  const [editMode, setEditMode] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedSource, setSelectedSource] = useState<SourceSel | null>(null);

  const [assignTarget, setAssignTarget] = useState<Location | null>(null);
  const [moveTarget, setMoveTarget] = useState<Location | null>(null);
  const [qtyInput, setQtyInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBatches();
    fetchLocations();
  }, []);

  const clearSelections = () => {
    setSelectedBatch(null);
    setSelectedSource(null);
  };

  const handleEditToggle = () => {
    setEditMode(prev => !prev);
    clearSelections();
  };

  const handleCreateMockLocations = async () => {
    await createLocation({ zone: 'Calle A', block: 'Bloque 1', level: 'Piso 1', capacity: 1000 });
    await createLocation({ zone: 'Calle A', block: 'Bloque 2', level: 'Piso 1', capacity: 1000 });
    await createLocation({ zone: 'Calle B', block: 'Bloque 1', level: 'Piso 1', capacity: 500 });
    await createLocation({ zone: 'Calle B', block: 'Bloque 1', level: 'Piso 2', capacity: 500 });
    fetchLocations();
  };

  const handleSelectBatch = (b: Batch) => {
    setSelectedSource(null);
    setSelectedBatch(b);
  };

  const handleChipPress = (loc: Location, blRow: LocationBatchRow) => {
    if (!editMode) return;
    const raw = loc.batches.find(x => x.id === blRow.id);
    if (!raw) return;
    setSelectedBatch(null);
    setSelectedSource({
      batchLocationId: raw.id,
      batchId: raw.batch.id,
      fromLocationId: loc.id,
      fromLabel: `${loc.zone} · ${loc.block} · ${loc.level}`,
      batchCode: raw.batch.batchCode,
      productName: raw.batch.product?.name ?? '—',
      available: raw.quantity,
    });
  };

  const handleTilePress = (loc: Location) => {
    if (selectedSource) {
      if (selectedSource.fromLocationId === loc.id) {
        Alert.alert('Misma ubicación', 'El lote ya está aquí. Elegí otra ubicación destino.');
        return;
      }
      setQtyInput(String(selectedSource.available));
      setMoveTarget(loc);
      return;
    }
    if (selectedBatch) {
      setQtyInput(String(selectedBatch.currentQuantity));
      setAssignTarget(loc);
      return;
    }
    if (editMode) {
      Alert.alert(
        'Seleccioná un origen',
        'Tocá un lote dentro de una ubicación para moverlo, o un lote del panel izquierdo para asignar desde stock.',
      );
    } else {
      Alert.alert(
        'Modo vista',
        'Activá el modo edición (lápiz arriba a la derecha) para mover o asignar lotes.',
      );
    }
  };

  const closeAssign = () => {
    setAssignTarget(null);
    setQtyInput('');
  };
  const closeMove = () => {
    setMoveTarget(null);
    setQtyInput('');
  };

  const confirmAssign = async () => {
    if (!selectedBatch || !assignTarget) return;
    const q = parseInt(qtyInput, 10);
    if (!q || q <= 0) {
      Alert.alert('Cantidad inválida', 'Ingresá un número mayor a cero.');
      return;
    }
    setSubmitting(true);
    try {
      await assignBatch(selectedBatch.id, assignTarget.id, q);
      closeAssign();
      setSelectedBatch(null);
      fetchLocations();
    } catch {
      Alert.alert('Error', 'No se pudo asignar el lote.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmMove = async () => {
    if (!selectedSource || !moveTarget) return;
    const q = parseInt(qtyInput, 10);
    if (!q || q <= 0) {
      Alert.alert('Cantidad inválida', 'Ingresá un número mayor a cero.');
      return;
    }
    if (q > selectedSource.available) {
      Alert.alert('Cantidad excede disponible', `Solo hay ${selectedSource.available} en origen.`);
      return;
    }
    setSubmitting(true);
    try {
      await moveBatch(selectedSource.batchId, selectedSource.fromLocationId, moveTarget.id, q);
      closeMove();
      setSelectedSource(null);
      fetchLocations();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message ?? 'No se pudo mover el lote.');
    } finally {
      setSubmitting(false);
    }
  };

  const usedFor = (loc: Location) =>
    loc.batches?.reduce((s: number, b: any) => s + (b.quantity || 0), 0) ?? 0;

  const subtitle = editMode
    ? selectedSource
      ? `Moviendo ${selectedSource.batchCode} desde ${selectedSource.fromLabel}. Tocá la ubicación destino.`
      : selectedBatch
      ? `Asignando ${selectedBatch.batchCode}. Tocá la ubicación destino.`
      : 'Tocá un lote dentro de una ubicación para moverlo, o uno del panel izquierdo para asignar.'
    : 'Vista del almacén. Activá el lápiz para editar.';

  return (
    <View style={styles.container}>
      <ScreenHeader
        eyebrow={editMode ? 'Modo edición' : 'Asignación física'}
        title="Mapa del almacén"
        subtitle={subtitle}
        right={
          <HeaderAction
            label={editMode ? '✓ Listo' : '✎ Editar'}
            onPress={handleEditToggle}
            variant={editMode ? 'primary' : 'ghost'}
          />
        }
      />

      {editMode && (selectedSource || selectedBatch) ? (
        <View style={styles.banner}>
          <View style={styles.bannerDot} />
          <View style={{ flex: 1 }}>
            {selectedSource ? (
              <>
                <Text style={styles.bannerTitle}>
                  {selectedSource.batchCode} · {selectedSource.productName}
                </Text>
                <Text style={styles.bannerSub}>
                  Origen: {selectedSource.fromLabel} · Disponible: {selectedSource.available}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.bannerTitle}>
                  {selectedBatch?.batchCode} · {selectedBatch?.product?.name ?? '—'}
                </Text>
                <Text style={styles.bannerSub}>
                  Stock disponible: {selectedBatch?.currentQuantity}
                </Text>
              </>
            )}
          </View>
          <TouchableOpacity onPress={clearSelections} style={styles.bannerClear}>
            <Text style={styles.bannerClearText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.body}>
        {/* LEFT — batches column */}
        <View style={styles.leftCol}>
          <View style={styles.colHead}>
            <Text style={styles.colEyebrow}>Disponibles</Text>
            <Text style={styles.colTitle}>Lotes</Text>
          </View>
          <ScrollView style={styles.leftList} contentContainerStyle={{ paddingBottom: space.base }}>
            {batches.length === 0 ? (
              <Text style={styles.empty}>No hay lotes registrados.</Text>
            ) : (
              batches.map(batch => {
                const isSel = selectedBatch?.id === batch.id;
                const disabled = !editMode;
                return (
                  <TouchableOpacity
                    key={batch.id}
                    onPress={() => handleSelectBatch(batch)}
                    activeOpacity={0.85}
                    disabled={disabled}
                    style={[
                      styles.batchRow,
                      isSel && styles.batchRowSel,
                      disabled && styles.batchRowDisabled,
                    ]}
                  >
                    <View style={styles.batchHead}>
                      <Text style={[styles.batchCode, isSel && { color: palette.cobaltDeep }]}>
                        {batch.batchCode}
                      </Text>
                      <Text style={[styles.batchQty, isSel && { color: palette.cobaltDeep }]}>
                        {batch.currentQuantity}
                      </Text>
                    </View>
                    <Text style={styles.batchProd} numberOfLines={1}>
                      {batch.product?.name ?? '—'}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>

        {/* RIGHT — locations grid */}
        <View style={styles.rightCol}>
          <View style={styles.colHead}>
            <View style={{ flex: 1 }}>
              <Text style={styles.colEyebrow}>Ubicaciones físicas</Text>
              <Text style={styles.colTitle}>Calle · Bloque · Piso</Text>
            </View>
            {locations.length === 0 ? (
              <HeaderAction label="Crear mapa base" onPress={handleCreateMockLocations} variant="ghost" />
            ) : null}
          </View>

          {locations.length === 0 ? (
            <EmptyState
              title="Aún no hay ubicaciones"
              hint="Crea un mapa base para empezar a asignar lotes a Calles, Bloques y Pisos."
            />
          ) : (
            <ScrollView contentContainerStyle={styles.grid}>
              {locations.map(loc => {
                const used = usedFor(loc);
                const isOrigin = selectedSource?.fromLocationId === loc.id;
                const isTargetCandidate =
                  editMode && (selectedSource || selectedBatch) && !isOrigin;
                return (
                  <View key={loc.id} style={styles.gridCell}>
                    <LocationTile
                      zone={loc.zone}
                      block={loc.block}
                      level={loc.level}
                      capacity={loc.capacity}
                      used={used}
                      batches={(loc.batches ?? []).map((b: any) => ({
                        id: b.id,
                        batchId: b.batch?.id,
                        code: b.batch?.batchCode ?? '—',
                        qty: b.quantity,
                      }))}
                      editMode={editMode}
                      isOrigin={!!isOrigin}
                      isTargetCandidate={!!isTargetCandidate}
                      selectedChipId={
                        isOrigin ? selectedSource?.batchLocationId : undefined
                      }
                      onChipPress={
                        editMode
                          ? (b: LocationBatchRow) => handleChipPress(loc, b)
                          : undefined
                      }
                      onPress={() => handleTilePress(loc)}
                    />
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>

      {/* Assign dialog (from stock) */}
      <Portal>
        <Dialog
          visible={!!assignTarget}
          onDismiss={closeAssign}
          style={{ backgroundColor: palette.paper, borderRadius: radius.lg }}
        >
          <Dialog.Title style={{ color: palette.ink, fontWeight: type.semi as any }}>
            Asignar a {assignTarget?.zone}
          </Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLine}>
              Lote{'  '}
              <Text style={styles.dialogStrong}>{selectedBatch?.batchCode}</Text>
            </Text>
            <Text style={styles.dialogLineMute}>
              Stock disponible: {selectedBatch?.currentQuantity}
            </Text>
            <TextInput
              label="Cantidad a colocar"
              value={qtyInput}
              onChangeText={setQtyInput}
              keyboardType="numeric"
              mode="outlined"
              style={styles.input}
              outlineColor={palette.rail}
              activeOutlineColor={palette.cobalt}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button textColor={palette.inkSoft} onPress={closeAssign} disabled={submitting}>
              Cancelar
            </Button>
            <Button
              mode="contained"
              buttonColor={palette.cobalt}
              textColor="#FFFFFF"
              onPress={confirmAssign}
              loading={submitting}
              disabled={submitting}
            >
              Confirmar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Move dialog (between locations) */}
      <Portal>
        <Dialog
          visible={!!moveTarget}
          onDismiss={closeMove}
          style={{ backgroundColor: palette.paper, borderRadius: radius.lg }}
        >
          <Dialog.Title style={{ color: palette.ink, fontWeight: type.semi as any }}>
            Mover lote
          </Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLine}>
              <Text style={styles.dialogStrong}>{selectedSource?.batchCode}</Text> ·{' '}
              {selectedSource?.productName}
            </Text>
            <View style={styles.routeBox}>
              <View style={styles.routeNode}>
                <Text style={styles.routeLabel}>Origen</Text>
                <Text style={styles.routeValue}>{selectedSource?.fromLabel}</Text>
              </View>
              <Text style={styles.routeArrow}>→</Text>
              <View style={styles.routeNode}>
                <Text style={styles.routeLabel}>Destino</Text>
                <Text style={styles.routeValue}>
                  {moveTarget ? `${moveTarget.zone} · ${moveTarget.block} · ${moveTarget.level}` : ''}
                </Text>
              </View>
            </View>
            <Text style={styles.dialogLineMute}>
              Disponible en origen: {selectedSource?.available}
            </Text>
            <TextInput
              label="Cantidad a mover"
              value={qtyInput}
              onChangeText={setQtyInput}
              keyboardType="numeric"
              mode="outlined"
              style={styles.input}
              outlineColor={palette.rail}
              activeOutlineColor={palette.cobalt}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button textColor={palette.inkSoft} onPress={closeMove} disabled={submitting}>
              Cancelar
            </Button>
            <Button
              mode="contained"
              buttonColor={palette.cobalt}
              textColor="#FFFFFF"
              onPress={confirmMove}
              loading={submitting}
              disabled={submitting}
            >
              Mover
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.frost,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.md,
    backgroundColor: palette.cobaltTint,
    borderColor: palette.cobalt,
    borderWidth: 1,
    borderRadius: radius.sm,
    gap: space.sm,
  },
  bannerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.cobalt,
  },
  bannerTitle: {
    fontSize: type.md,
    fontWeight: type.semi,
    color: palette.cobaltDeep,
    letterSpacing: type.trackCode,
  },
  bannerSub: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
  },
  bannerClear: {
    paddingHorizontal: space.sm,
    paddingVertical: 4,
  },
  bannerClearText: {
    fontSize: type.sm,
    fontWeight: type.semi,
    color: palette.cobaltDeep,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    gap: space.md,
  },
  leftCol: {
    width: '34%',
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.rail,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  rightCol: {
    flex: 1,
  },
  colHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.base,
    paddingTop: space.base,
    paddingBottom: space.sm,
  },
  colEyebrow: {
    fontSize: type.xs,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    color: palette.inkMute,
    textTransform: 'uppercase',
  },
  colTitle: {
    fontSize: type.lg,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackTight,
    marginTop: 2,
  },
  leftList: {
    flex: 1,
    paddingHorizontal: space.sm,
  },
  empty: {
    fontSize: type.sm,
    color: palette.inkFaint,
    fontStyle: 'italic',
    paddingHorizontal: space.sm,
    paddingVertical: space.md,
  },
  batchRow: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.railSoft,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    marginBottom: space.sm,
  },
  batchRowSel: {
    backgroundColor: palette.cobaltTint,
    borderColor: palette.cobalt,
  },
  batchRowDisabled: {
    opacity: 0.55,
  },
  batchHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  batchCode: {
    fontSize: type.md,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackCode,
  },
  batchQty: {
    fontSize: type.md,
    fontWeight: type.bold,
    color: palette.cobaltDeep,
    fontVariant: ['tabular-nums'],
  },
  batchProd: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: space.lg,
  },
  gridCell: {
    width: '50%',
    padding: 4,
  },
  dialogLine: {
    fontSize: type.md,
    color: palette.inkSoft,
  },
  dialogLineMute: {
    fontSize: type.sm,
    color: palette.inkMute,
    marginTop: 4,
  },
  dialogStrong: {
    color: palette.ink,
    fontWeight: type.semi,
  },
  input: {
    marginTop: space.md,
    backgroundColor: palette.paper,
  },
  routeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: space.md,
    padding: space.sm,
    backgroundColor: palette.paperSunk,
    borderRadius: radius.sm,
    gap: space.sm,
  },
  routeNode: {
    flex: 1,
  },
  routeLabel: {
    fontSize: type.xs,
    color: palette.inkMute,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
  },
  routeValue: {
    fontSize: type.sm,
    color: palette.ink,
    fontWeight: type.semi,
    marginTop: 2,
  },
  routeArrow: {
    fontSize: type.lg,
    color: palette.cobalt,
    fontWeight: type.bold,
  },
});
