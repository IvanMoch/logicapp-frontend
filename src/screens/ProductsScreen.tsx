import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet, Alert, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useProductsStore, Product } from '../store/productsStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import HeaderAction from '../components/ui/HeaderAction';
import EmptyState from '../components/ui/EmptyState';
import { openProductPdf, openTotalInventoryPdf } from '../api/pdf';

type ProductsStackParamList = {
  ProductsList: undefined;
  ProductForm: undefined;
};

type NavigationProp = NativeStackNavigationProp<ProductsStackParamList, 'ProductsList'>;

export default function ProductsScreen() {
  const { products, loading, fetchProducts } = useProductsStore();
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleGeneratePdf = (id: string) => {
    openProductPdf(id);
  };

  const handleDownloadTotal = () => {
    openTotalInventoryPdf();
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <View style={[styles.row, index === 0 && styles.firstRow]}>
      <View style={styles.skuCol}>
        <Text style={styles.skuLabel}>SKU</Text>
        <Text style={styles.sku} numberOfLines={1}>{item.sku}</Text>
      </View>
      <View style={styles.detailCol}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <View style={styles.metaRow}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{item.category}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => handleGeneratePdf(item.id)}
        style={styles.pdfBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.pdfLabel}>PDF</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        eyebrow="Catálogo"
        title="Productos"
        subtitle={`${products.length} ${products.length === 1 ? 'artículo registrado' : 'artículos registrados'}.`}
        right={
          <View style={styles.headerActions}>
            <HeaderAction
              label="Descargar total"
              onPress={handleDownloadTotal}
              variant="secondary"
            />
            <HeaderAction
              label="+ Producto"
              onPress={() => navigation.navigate('ProductForm')}
            />
          </View>
        }
      />

      {loading && products.length === 0 ? (
        <ActivityIndicator style={styles.loader} size="large" color={palette.cobalt} />
      ) : products.length === 0 ? (
        <EmptyState
          title="Aún no hay productos"
          hint="Crea el primer producto del catálogo para empezar a registrar lotes y movimientos."
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.frost,
  },
  loader: {
    marginTop: space.xxxl,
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
  skuCol: {
    width: 96,
    borderRightWidth: 1,
    borderRightColor: palette.rail,
    paddingRight: space.md,
  },
  skuLabel: {
    fontSize: type.xs,
    color: palette.inkMute,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
  },
  sku: {
    fontSize: type.md,
    color: palette.ink,
    fontWeight: type.bold,
    letterSpacing: type.trackCode,
    marginTop: 2,
  },
  detailCol: {
    flex: 1,
  },
  name: {
    fontSize: type.md,
    color: palette.ink,
    fontWeight: type.semi,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: space.xs,
  },
  tag: {
    backgroundColor: palette.cobaltTint,
    borderRadius: radius.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: type.xs,
    color: palette.cobaltDeep,
    fontWeight: type.semi,
    letterSpacing: 0.2,
  },
  pdfBtn: {
    width: 44,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.cobaltTint,
    borderWidth: 1,
    borderColor: palette.cobalt,
  },
  pdfLabel: {
    fontSize: type.xs,
    color: palette.cobaltDeep,
    fontWeight: type.bold,
  },
  headerActions: {
    flexDirection: 'row',
    gap: space.sm,
  },
});
