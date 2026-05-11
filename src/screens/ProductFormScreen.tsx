import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useProductsStore } from '../store/productsStore';
import { useNavigation } from '@react-navigation/native';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import Field from '../components/ui/Field';

export default function ProductFormScreen() {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [minStockLevel, setMinStockLevel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { createProduct, loading } = useProductsStore();
  const navigation = useNavigation();

  const handleSave = async () => {
    if (!sku || !name || !category || !minStockLevel) {
      setError('Completa los campos obligatorios marcados.');
      return;
    }
    setError(null);
    try {
      await createProduct({
        sku,
        name,
        category,
        description,
        minStockLevel: parseInt(minStockLevel, 10),
      });
      navigation.goBack();
    } catch (e) {
      setError('No se pudo guardar el producto. Verifica que el SKU no esté duplicado.');
    }
  };

  const inputProps = {
    mode: 'outlined' as const,
    style: styles.input,
    outlineColor: palette.rail,
    activeOutlineColor: palette.cobalt,
    textColor: palette.ink,
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: space.xxxl }}>
      <ScreenHeader
        eyebrow="Catálogo · nuevo"
        title="Registrar producto"
        subtitle="Define el SKU, categoría y umbral mínimo de stock para emitir alertas."
      />

      <View style={styles.formCol}>
        <Field label="SKU" required hint="Identificador único usado en etiquetas y movimientos.">
          <TextInput {...inputProps} value={sku} onChangeText={setSku} placeholder="Ej: PRD-0001" autoCapitalize="characters" />
        </Field>

        <Field label="Nombre del producto" required>
          <TextInput {...inputProps} value={name} onChangeText={setName} placeholder="Ej: Aceite girasol 900ml" />
        </Field>

        <Field label="Categoría" required>
          <TextInput {...inputProps} value={category} onChangeText={setCategory} placeholder="Ej: Aceites, Lácteos, Limpieza" />
        </Field>

        <Field label="Stock mínimo" required hint="Cuando el stock total cae por debajo de este número se dispara la alerta.">
          <TextInput {...inputProps} value={minStockLevel} onChangeText={setMinStockLevel} keyboardType="numeric" placeholder="0" />
        </Field>

        <Field label="Descripción" hint="Opcional — texto libre para detalles adicionales.">
          <TextInput {...inputProps} value={description} onChangeText={setDescription} multiline numberOfLines={3} />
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
            Guardar producto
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
