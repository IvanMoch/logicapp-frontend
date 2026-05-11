import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity } from 'react-native';
import { TextInput, Button, Dialog, Portal } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useMovementsStore } from '../store/movementsStore';
import { useBatchesStore } from '../store/batchesStore';
import { useNavigation } from '@react-navigation/native';
import { openMovementPdf } from '../api/pdf';
import { palette, space, type as t, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import Field from '../components/ui/Field';

type MovType = 'IN' | 'OUT';

export default function MovementFormScreen() {
  const [type, setType] = useState<MovType>('OUT');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedMovementId, setSavedMovementId] = useState<string | null>(null);

  const { createMovement, loading } = useMovementsStore();
  const { batches, fetchBatches } = useBatchesStore();
  const navigation = useNavigation();

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleSave = async () => {
    const qtyNum = parseInt(quantity, 10);
    if (!selectedBatchId) {
      setError('Selecciona un lote.');
      return;
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setError('La cantidad debe ser un número mayor a cero.');
      return;
    }
    setError(null);
    try {
      const movementId = await createMovement({
        type,
        details: [{ batchId: selectedBatchId, quantity: qtyNum }],
      });
      setSavedMovementId(movementId);
    } catch (e: any) {
      const apiMsg = e?.response?.data?.message;
      setError(
        typeof apiMsg === 'string'
          ? apiMsg
          : 'No se pudo guardar. Verifica el stock disponible del lote.',
      );
    }
  };

  const handleDismissSuccess = () => {
    setSavedMovementId(null);
    navigation.goBack();
  };

  const handleViewPdf = async () => {
    if (!savedMovementId) return;
    const id = savedMovementId;
    setSavedMovementId(null);
    await openMovementPdf(id);
    navigation.goBack();
  };

  return (
    <>
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: space.xxxl }}>
      <ScreenHeader
        eyebrow="Flujo · nuevo"
        title="Registrar transacción"
        subtitle="Selecciona dirección, lote y cantidad. Se generará un PDF como comprobante."
      />

      <View style={styles.formCol}>
        <Field label="Dirección del movimiento" required>
          <View style={styles.toggleRow}>
            <TypeToggle
              label="Salida"
              caption="Despacho / venta"
              active={type === 'OUT'}
              onPress={() => setType('OUT')}
              tone="cobalt"
            />
            <TypeToggle
              label="Entrada"
              caption="Recepción"
              active={type === 'IN'}
              onPress={() => setType('IN')}
              tone="mint"
            />
          </View>
        </Field>

        <Field label="Lote a afectar" required>
          <View style={styles.pickerShell}>
            <Picker
              selectedValue={selectedBatchId}
              onValueChange={setSelectedBatchId}
              dropdownIconColor={palette.cobalt}
              style={styles.picker}
            >
              <Picker.Item label="Seleccionar un lote…" value="" color={palette.inkFaint} />
              {batches.map(b => (
                <Picker.Item
                  key={b.id}
                  label={`${b.batchCode}  ·  ${b.product?.name}  ·  stock ${b.currentQuantity}`}
                  value={b.id}
                  color={palette.ink}
                />
              ))}
            </Picker>
          </View>
        </Field>

        <Field label="Cantidad" required>
          <TextInput
            mode="outlined"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
            placeholder="0"
            outlineColor={palette.rail}
            activeOutlineColor={palette.cobalt}
            textColor={palette.ink}
            style={styles.input}
          />
        </Field>

        {error ? (
          <View style={styles.error}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            textColor={palette.inkSoft}
            style={styles.cancel}
            theme={{ colors: { outline: palette.rail } }}
          >
            Cancelar
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            buttonColor={palette.cobalt}
            textColor="#FFFFFF"
            style={styles.save}
          >
            Guardar y generar PDF
          </Button>
        </View>
      </View>
    </ScrollView>

    <Portal>
      <Dialog
        visible={!!savedMovementId}
        onDismiss={handleDismissSuccess}
        style={{ backgroundColor: palette.paper, borderRadius: radius.lg }}
      >
        <Dialog.Title style={{ color: palette.ink, fontWeight: t.semi as any }}>
          Transacción guardada
        </Dialog.Title>
        <Dialog.Content>
          <Text style={{ color: palette.inkSoft, fontSize: t.md, lineHeight: 20 }}>
            El movimiento se registró y el stock fue actualizado. ¿Querés ver el comprobante PDF ahora?
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button textColor={palette.inkSoft} onPress={handleDismissSuccess}>
            Volver
          </Button>
          <Button
            mode="contained"
            buttonColor={palette.cobalt}
            textColor="#FFFFFF"
            onPress={handleViewPdf}
          >
            Ver PDF
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
    </>
  );
}

function TypeToggle({
  label,
  caption,
  active,
  onPress,
  tone,
}: {
  label: string;
  caption: string;
  active: boolean;
  onPress: () => void;
  tone: 'cobalt' | 'mint';
}) {
  const accent = tone === 'cobalt' ? palette.cobalt : palette.mint;
  const tint = tone === 'cobalt' ? palette.cobaltTint : palette.mintTint;
  const ink = tone === 'cobalt' ? palette.cobaltDeep : palette.mintInk;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        toggleStyles.box,
        active && { backgroundColor: tint, borderColor: accent },
      ]}
    >
      <View style={toggleStyles.head}>
        <View style={[toggleStyles.dot, active && { backgroundColor: accent, borderColor: accent }]} />
        <Text style={[toggleStyles.label, active && { color: ink }]}>{label}</Text>
      </View>
      <Text style={[toggleStyles.caption, active && { color: ink }]}>{caption}</Text>
    </TouchableOpacity>
  );
}

const toggleStyles = StyleSheet.create({
  box: {
    flex: 1,
    paddingVertical: space.md,
    paddingHorizontal: space.base,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.rail,
    backgroundColor: palette.paper,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: 4,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: palette.inkFaint,
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: t.md,
    fontWeight: t.semi,
    color: palette.inkSoft,
  },
  caption: {
    fontSize: t.xs,
    color: palette.inkMute,
    marginLeft: 20,
    fontWeight: t.medium,
    letterSpacing: 0.2,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.frost,
  },
  formCol: {
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  input: {
    backgroundColor: palette.paper,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: space.md,
  },
  pickerShell: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.rail,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  picker: {
    color: palette.ink,
    backgroundColor: palette.paper,
  },
  error: {
    backgroundColor: palette.emberTint,
    borderWidth: 1,
    borderColor: 'rgba(110, 42, 24, 0.20)',
    borderRadius: radius.sm,
    padding: space.md,
    marginTop: space.sm,
  },
  errorText: {
    color: palette.emberInk,
    fontSize: t.sm,
    fontWeight: t.medium,
  },
  actions: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: space.lg,
  },
  cancel: {
    flex: 1,
    borderColor: palette.rail,
  },
  save: {
    flex: 2,
  },
});
