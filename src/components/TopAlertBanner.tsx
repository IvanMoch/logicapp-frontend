import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ScrollView } from 'react-native';
import { useBatchesStore, ExpirationSeverity } from '../store/batchesStore';
import { useProductsStore } from '../store/productsStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, space, type, radius } from '../theme/tokens';

type SeverityTheme = {
  bg: string;
  ink: string;
  border: string;
  mark: string;
};

const SEVERITY_THEME: Record<ExpirationSeverity | 'reposicion', SeverityTheme> = {
  critical: {
    bg: palette.emberTint,
    ink: palette.emberInk,
    border: 'rgba(110, 42, 24, 0.18)',
    mark: palette.ember,
  },
  urgent: {
    bg: palette.amberTint,
    ink: palette.amberInk,
    border: 'rgba(122, 80, 18, 0.18)',
    mark: palette.amber,
  },
  caution: {
    bg: palette.saffronTint,
    ink: palette.saffronInk,
    border: 'rgba(122, 95, 15, 0.18)',
    mark: palette.saffron,
  },
  reposicion: {
    bg: palette.cobaltTint,
    ink: palette.cobaltDeep,
    border: 'rgba(27, 74, 135, 0.18)',
    mark: palette.cobalt,
  },
};

const SEVERITY_LABEL: Record<ExpirationSeverity, string> = {
  critical: 'Crítico',
  urgent: 'Urgente',
  caution: 'Precaución',
};

export default function TopAlertBanner() {
  const { expiringBatches, fetchExpiringBatches } = useBatchesStore();
  const { lowStockProducts, fetchLowStock } = useProductsStore();
  const [dismissed, setDismissed] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchExpiringBatches();
    fetchLowStock();
  }, []);

  const grouped = useMemo(() => {
    const g: Record<ExpirationSeverity, typeof expiringBatches> = {
      critical: [],
      urgent: [],
      caution: [],
    };
    expiringBatches.forEach(b => {
      const sev = (b.severity ?? 'caution') as ExpirationSeverity;
      g[sev].push(b);
    });
    return g;
  }, [expiringBatches]);

  if (dismissed || (expiringBatches.length === 0 && lowStockProducts.length === 0)) {
    return null;
  }

  const totalAlerts = expiringBatches.length + lowStockProducts.length;

  // Theme picks the most severe active level (critical > urgent > caution > reposicion).
  const themeKey: ExpirationSeverity | 'reposicion' = grouped.critical.length > 0
    ? 'critical'
    : grouped.urgent.length > 0
    ? 'urgent'
    : grouped.caution.length > 0
    ? 'caution'
    : 'reposicion';
  const theme = SEVERITY_THEME[themeKey];

  return (
    <View style={[styles.outer, { paddingTop: insets.top, backgroundColor: theme.bg, borderBottomColor: theme.border }]}>
      <View style={styles.banner}>
        <View style={styles.markCol}>
          <View style={[styles.mark, { backgroundColor: theme.mark }]}>
            <Text style={styles.markNum}>{totalAlerts}</Text>
          </View>
        </View>
        <ScrollView style={styles.textCol} showsVerticalScrollIndicator={false}>
          {(['critical', 'urgent', 'caution'] as ExpirationSeverity[]).map(sev => {
            const items = grouped[sev];
            if (items.length === 0) return null;
            return (
              <View key={sev} style={styles.alertGroup}>
                <Text style={[styles.label, { color: theme.ink }]}>
                  {SEVERITY_LABEL[sev]} ({items.length})
                </Text>
                {items.map(batch => (
                  <Text key={batch.id} style={[styles.detail, { color: theme.ink }]}>
                    • Lote <Text style={styles.bold}>{batch.batchCode}</Text> de{' '}
                    <Text style={styles.bold}>{batch.product.name}</Text>
                    {typeof batch.daysUntilExpiration === 'number'
                      ? batch.daysUntilExpiration < 0
                        ? ` — vencido hace ${Math.abs(batch.daysUntilExpiration)}d`
                        : ` — vence en ${batch.daysUntilExpiration}d`
                      : ''}
                    .
                  </Text>
                ))}
              </View>
            );
          })}
          {lowStockProducts.length > 0 && (
            <View style={[styles.alertGroup, expiringBatches.length > 0 && { marginTop: space.sm }]}>
              <Text style={[styles.label, { color: theme.ink }]}>Stock bajo ({lowStockProducts.length})</Text>
              {lowStockProducts.map(product => (
                <Text key={product.id} style={[styles.detail, { color: theme.ink }]}>
                  • <Text style={styles.bold}>{product.name}</Text> está por debajo del nivel mínimo.
                </Text>
              ))}
            </View>
          )}
        </ScrollView>
        <TouchableOpacity onPress={() => setDismissed(true)} style={styles.close} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.closeGlyph, { color: theme.ink }]}>×</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderBottomWidth: 1,
    zIndex: 1000,
    maxHeight: 220,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: space.base,
    paddingVertical: space.md,
    gap: space.md,
  },
  markCol: {
    flexShrink: 0,
    marginTop: 2,
  },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markNum: {
    color: '#FFFFFF',
    fontSize: type.md,
    fontWeight: type.bold,
    fontVariant: ['tabular-nums'],
  },
  textCol: {
    flex: 1,
  },
  alertGroup: {
    gap: 2,
    marginBottom: space.xs,
  },
  label: {
    fontSize: type.xs,
    fontWeight: type.black,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  detail: {
    fontSize: type.sm,
    lineHeight: 18,
  },
  bold: {
    fontWeight: type.bold,
  },
  close: {
    padding: 4,
    marginTop: -4,
  },
  closeGlyph: {
    fontSize: 22,
    lineHeight: 22,
    fontWeight: type.medium,
  },
});
