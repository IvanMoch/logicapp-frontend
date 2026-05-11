import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, Alert } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useBatchesStore } from '../store/batchesStore';
import { useProductsStore } from '../store/productsStore';
import { useNavigation } from '@react-navigation/native';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import Field from '../components/ui/Field';

export default function BatchFormScreen() {
  const [productId, setProductId] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { createBatch, loading } = useBatchesStore();
  const { products, fetchProducts } = useProductsStore();
  const navigation = useNavigation();

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSave = async () => {
    if (!productId || !batchCode || !expirationDate) {
      setError('Completa los campos obligatorios.');
      return;
    }
    setError(null);
    try {
      await createBatch({
        productId,
        batchCode,
        expirationDate: new Date(expirationDate).toISOString(),
        initialQuantity: 0,
        currentQuantity: 0,
      });
      Alert.alert('Lote registrado', 'Ahora podés registrar una entrada para asignarle stock.');
      navigation.goBack();
    } catch (e) {
      setError('No se pudo registrar el lote. Verifica el formato de fecha (AAAA-MM-DD).');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: space.xxxl }}>
      <ScreenHeader
        eyebrow="Inventario · nuevo lote"
        title="Registrar lote"
        subtitle="Asocia un código de lote a un producto y define su fecha de vencimiento."
      />

      <View style={styles.formCol}>
        <Field label="Producto" required>
          <View style={styles.pickerShell}>
            <Picker
              selectedValue={productId}
              onValueChange={setProductId}
              dropdownIconColor={palette.cobalt}
              style={styles.picker}
            >
              <Picker.Item label="Seleccionar un producto…" value="" color={palette.inkFaint} />
              {products.map(p => (
                <Picker.Item key={p.id} label={`${p.sku}  ·  ${p.name}`} value={p.id} color={palette.ink} />
              ))}
            </Picker>
          </View>
        </Field>

        <Field label="Código de lote" required hint="Identificador propio del lote — suele venir impreso del proveedor.">
          <TextInput
            mode="outlined"
            value={batchCode}
            onChangeText={setBatchCode}
            placeholder="Ej: LOT-2026-0142"
            outlineColor={palette.rail}
            activeOutlineColor={palette.cobalt}
            textColor={palette.ink}
            style={styles.input}
            autoCapitalize="characters"
          />
        </Field>

        <Field label="Fecha de vencimiento" required hint="Formato AAAA-MM-DD. Los lotes próximos a vencer disparan el banner superior.">
          <TextInput
            mode="outlined"
            value={expirationDate}
            onChangeText={setExpirationDate}
            placeholder="2026-12-31"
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
            Registrar lote
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}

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
    fontSize: type.sm,
    fontWeight: type.medium,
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
