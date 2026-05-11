import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useBatchesStore, Batch, ExpirationSeverity } from '../store/batchesStore';
import { useProductsStore } from '../store/productsStore';
import { useRecommendationsStore, AlertRecommendation } from '../store/recommendationsStore';
import { palette, space, type, radius } from '../theme/tokens';
import ScreenHeader from '../components/ui/ScreenHeader';
import HeaderAction from '../components/ui/HeaderAction';
import Surface from '../components/ui/Surface';
import { openAlertsPdf } from '../api/pdf';

type SeverityMeta = {
  level: ExpirationSeverity;
  title: string;
  criterion: string;
  action: string;
  indicator: string;
  badgeBg: string;
  badgeInk: string;
};

const SEVERITY_META: Record<ExpirationSeverity, SeverityMeta> = {
  critical: {
    level: 'critical',
    title: 'Crítico',
    criterion: 'Productos con menos de 15 días para vencer',
    action: 'Retirar del anaquel o tramitar devolución al proveedor.',
    indicator: palette.ember,
    badgeBg: palette.emberTint,
    badgeInk: palette.emberInk,
  },
  urgent: {
    level: 'urgent',
    title: 'Urgente',
    criterion: 'Productos con 15 a 30 días para vencer',
    action: 'Ofrecer con descuento, priorizar en despacho, contactar clientes frecuentes.',
    indicator: palette.amber,
    badgeBg: palette.amberTint,
    badgeInk: palette.amberInk,
  },
  caution: {
    level: 'caution',
    title: 'Precaución',
    criterion: 'Productos con 30 a 60 días para vencer',
    action: 'Monitorear rotación, activar estrategia de venta proactiva.',
    indicator: palette.saffron,
    badgeBg: palette.saffronTint,
    badgeInk: palette.saffronInk,
  },
};

const SEVERITY_ORDER: ExpirationSeverity[] = ['critical', 'urgent', 'caution'];

type ListRow =
  | { kind: 'expirationHeader'; severity: ExpirationSeverity; key: string }
  | { kind: 'expiration'; batch: Batch; severity: ExpirationSeverity; key: string }
  | { kind: 'lowStockHeader'; key: string }
  | { kind: 'lowStock'; product: any; key: string };

export default function AlertsScreen() {
  const { expiringBatches, fetchExpiringBatches, loading: batchesLoading } = useBatchesStore();
  const { lowStockProducts, fetchLowStock, loading: productsLoading } = useProductsStore();
  const {
    byKey: recommendationsByKey,
    loading: recsLoading,
    regenerating,
    fetchActive: fetchRecommendations,
    regenerate,
  } = useRecommendationsStore();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const loading = batchesLoading || productsLoading;

  useEffect(() => {
    fetchExpiringBatches();
    fetchLowStock();
  }, []);

  // Trigger AI recommendations once we know what alerts exist (cache hit is instant).
  useEffect(() => {
    if (expiringBatches.length > 0 || lowStockProducts.length > 0) {
      fetchRecommendations();
    }
  }, [expiringBatches.length, lowStockProducts.length]);

  const handleDownloadPdf = () => {
    openAlertsPdf();
  };

  const toggleExpand = (key: string) =>
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  const groupedBySeverity = useMemo(() => {
    const groups: Record<ExpirationSeverity, Batch[]> = {
      critical: [],
      urgent: [],
      caution: [],
    };
    expiringBatches.forEach(b => {
      const sev = (b.severity ?? 'caution') as ExpirationSeverity;
      if (groups[sev]) groups[sev].push(b);
    });
    return groups;
  }, [expiringBatches]);

  const data: ListRow[] = useMemo(() => {
    const rows: ListRow[] = [];
    SEVERITY_ORDER.forEach(sev => {
      const batches = groupedBySeverity[sev];
      if (batches.length === 0) return;
      rows.push({ kind: 'expirationHeader', severity: sev, key: `eh-${sev}` });
      batches.forEach(b =>
        rows.push({ kind: 'expiration', batch: b, severity: sev, key: b.id }),
      );
    });
    if (lowStockProducts.length > 0) {
      rows.push({ kind: 'lowStockHeader', key: 'ls-h' });
      lowStockProducts.forEach((p: any) =>
        rows.push({ kind: 'lowStock', product: p, key: p.id }),
      );
    }
    return rows;
  }, [groupedBySeverity, lowStockProducts]);

  const renderSeverityHeader = (severity: ExpirationSeverity) => {
    const meta = SEVERITY_META[severity];
    return (
      <View style={styles.severityHeader}>
        <View style={styles.severityHeaderRow}>
          <View style={[styles.severityBadge, { backgroundColor: meta.badgeBg }]}>
            <View style={[styles.severityDot, { backgroundColor: meta.indicator }]} />
            <Text style={[styles.severityBadgeText, { color: meta.badgeInk }]}>
              {meta.title.toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={styles.severityCriterion}>{meta.criterion}</Text>
        <Text style={styles.severityAction}>{meta.action}</Text>
      </View>
    );
  };

  const renderLowStockHeader = () => (
    <View style={styles.lowStockHeader}>
      <View style={styles.severityHeaderRow}>
        <View style={[styles.severityBadge, { backgroundColor: palette.cobaltTint }]}>
          <View style={[styles.severityDot, { backgroundColor: palette.cobalt }]} />
          <Text style={[styles.severityBadgeText, { color: palette.cobaltDeep }]}>
            REPOSICIÓN
          </Text>
        </View>
      </View>
      <Text style={styles.severityCriterion}>Productos por debajo del nivel mínimo de stock</Text>
      <Text style={styles.severityAction}>Reabastecer para mantener cobertura mínima.</Text>
    </View>
  );

  const renderRecommendationBlock = (alertKey: string, accentColor: string) => {
    const rec: AlertRecommendation | undefined = recommendationsByKey[alertKey];
    const isRegenerating = !!regenerating[alertKey];
    const isExpanded = !!expanded[alertKey];

    if (!isExpanded) {
      return (
        <TouchableOpacity
          style={styles.iaToggle}
          onPress={() => toggleExpand(alertKey)}
          activeOpacity={0.7}
        >
          <Text style={[styles.iaToggleText, { color: accentColor }]}>
            {rec ? '▾ Ver sugerencia IA' : recsLoading ? '⋯ Generando sugerencia IA…' : '▾ Sugerencia IA no disponible'}
          </Text>
        </TouchableOpacity>
      );
    }

    if (!rec) {
      return (
        <View style={styles.iaContainer}>
          <View style={styles.iaHeaderRow}>
            <Text style={[styles.iaHeader, { color: accentColor }]}>Sugerencia IA</Text>
            <TouchableOpacity onPress={() => toggleExpand(alertKey)} hitSlop={8}>
              <Text style={styles.iaToggleText}>▴ Ocultar</Text>
            </TouchableOpacity>
          </View>
          {recsLoading || isRegenerating ? (
            <ActivityIndicator size="small" color={accentColor} style={{ marginVertical: space.sm }} />
          ) : (
            <Text style={styles.iaEmpty}>
              No hay sugerencia disponible. Verificar configuración de la API o conexión.
            </Text>
          )}
        </View>
      );
    }

    return (
      <View style={styles.iaContainer}>
        <View style={styles.iaHeaderRow}>
          <Text style={[styles.iaHeader, { color: accentColor }]}>Sugerencia IA</Text>
          <View style={styles.iaActions}>
            <TouchableOpacity
              onPress={() => regenerate(alertKey)}
              hitSlop={8}
              disabled={isRegenerating}
            >
              <Text style={[styles.iaActionText, isRegenerating && styles.iaActionDisabled]}>
                {isRegenerating ? 'Regenerando…' : '↻ Regenerar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleExpand(alertKey)} hitSlop={8}>
              <Text style={styles.iaActionText}>▴ Ocultar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.iaBody}>
          <View style={styles.iaCol}>
            <View style={styles.iaField}>
              <Text style={styles.iaLabel}>Acción inmediata</Text>
              <Text style={styles.iaValue}>{rec.accionInmediata}</Text>
            </View>
            <View style={styles.iaField}>
              <Text style={styles.iaLabel}>Canal sugerido</Text>
              <Text style={styles.iaValue}>{rec.canalSugerido}</Text>
            </View>
            <View style={styles.iaField}>
              <Text style={styles.iaLabel}>Cliente objetivo</Text>
              <Text style={styles.iaValue}>{rec.clienteObjetivo}</Text>
            </View>
          </View>
          <View style={styles.iaDiscount}>
            <Text style={styles.iaDiscountLabel}>Descuento</Text>
            <Text style={[styles.iaDiscountValue, { color: accentColor }]}>{rec.descuentoPct}%</Text>
          </View>
        </View>

        <View style={styles.iaSeasonality}>
          <Text style={styles.iaLabel}>Estacionalidad Venezuela</Text>
          <Text style={styles.iaSeasonalityText}>{rec.justificacionEstacional}</Text>
        </View>

        <Text style={styles.iaMeta}>
          Generado: {new Date(rec.generatedAt).toLocaleString('es-VE')}
        </Text>
      </View>
    );
  };

  const renderExpirationCard = (batch: Batch, severity: ExpirationSeverity) => {
    const meta = SEVERITY_META[severity];
    const days = batch.daysUntilExpiration;
    const daysLabel =
      typeof days === 'number'
        ? days < 0
          ? `Vencido hace ${Math.abs(days)} día${Math.abs(days) === 1 ? '' : 's'}`
          : days === 0
          ? 'Vence hoy'
          : `Vence en ${days} día${days === 1 ? '' : 's'}`
        : `Vence el ${new Date(batch.expirationDate).toLocaleDateString()}`;

    return (
      <Surface variant="paper" style={styles.alertCard}>
        <View style={[styles.indicator, { backgroundColor: meta.indicator }]} />
        <View style={styles.alertContent}>
          <Text style={styles.alertLabel}>{meta.title.toUpperCase()}</Text>
          <Text style={styles.alertMain}>
            Lote <Text style={styles.bold}>{batch.batchCode}</Text> de{' '}
            <Text style={styles.bold}>{batch.product.name}</Text>
          </Text>
          <Text style={styles.alertDetail}>
            {daysLabel} • {new Date(batch.expirationDate).toLocaleDateString()} • Stock: {batch.currentQuantity}
          </Text>
          {renderRecommendationBlock(`batch:${batch.id}`, meta.indicator)}
        </View>
      </Surface>
    );
  };

  const renderLowStockCard = (product: any) => (
    <Surface variant="paper" style={styles.alertCard}>
      <View style={[styles.indicator, { backgroundColor: palette.cobalt }]} />
      <View style={styles.alertContent}>
        <Text style={styles.alertLabel}>REPOSICIÓN</Text>
        <Text style={styles.alertMain}>
          <Text style={styles.bold}>{product.name}</Text> ({product.sku})
        </Text>
        <Text style={styles.alertDetail}>
          Stock insuficiente • Mínimo requerido: {product.minStockLevel}
        </Text>
        {renderRecommendationBlock(`product:${product.id}`, palette.cobalt)}
      </View>
    </Surface>
  );

  const renderItem = ({ item }: { item: ListRow }) => {
    switch (item.kind) {
      case 'expirationHeader':
        return renderSeverityHeader(item.severity);
      case 'expiration':
        return renderExpirationCard(item.batch, item.severity);
      case 'lowStockHeader':
        return renderLowStockHeader();
      case 'lowStock':
        return renderLowStockCard(item.product);
    }
  };

  const isEmpty = expiringBatches.length === 0 && lowStockProducts.length === 0;

  return (
    <View style={styles.container}>
      <ScreenHeader
        eyebrow="Notificaciones"
        title="Alertas de Inventario"
        subtitle="Niveles de alerta por proximidad de vencimiento y reposición de stock."
        right={
          <HeaderAction
            label="Generar Reporte PDF"
            onPress={handleDownloadPdf}
            variant="ghost"
          />
        }
      />

      {loading && isEmpty ? (
        <ActivityIndicator style={styles.loader} size="large" color={palette.cobalt} />
      ) : isEmpty ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Sin alertas activas</Text>
          <Text style={styles.emptyText}>El inventario está bajo control y no hay vencimientos próximos.</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.key}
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
  severityHeader: {
    marginTop: space.xl,
    marginBottom: space.md,
    paddingBottom: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.rail,
  },
  lowStockHeader: {
    marginTop: space.xl,
    marginBottom: space.md,
    paddingBottom: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.rail,
  },
  severityHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    gap: space.xs,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  severityBadgeText: {
    fontSize: type.xs,
    fontWeight: type.bold,
    letterSpacing: type.trackEyebrow,
  },
  severityCriterion: {
    fontSize: type.sm,
    fontWeight: type.semi,
    color: palette.ink,
    marginTop: 2,
  },
  severityAction: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
    lineHeight: 18,
  },
  alertCard: {
    flexDirection: 'row',
    marginBottom: space.sm,
    padding: 0,
    overflow: 'hidden',
  },
  indicator: {
    width: 6,
    alignSelf: 'stretch',
  },
  alertContent: {
    flex: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    justifyContent: 'center',
  },
  alertLabel: {
    fontSize: 10,
    fontWeight: type.bold,
    letterSpacing: 1,
    color: palette.inkMute,
    marginBottom: 2,
  },
  alertMain: {
    fontSize: type.md,
    color: palette.ink,
    fontWeight: type.medium,
  },
  alertDetail: {
    fontSize: type.sm,
    color: palette.inkSoft,
    marginTop: 2,
  },
  bold: {
    fontWeight: type.bold,
  },
  iaToggle: {
    marginTop: space.sm,
    paddingTop: space.xs,
    borderTopWidth: 1,
    borderTopColor: palette.railSoft,
  },
  iaToggleText: {
    fontSize: type.sm,
    fontWeight: type.semi,
    color: palette.cobaltDeep,
  },
  iaContainer: {
    marginTop: space.sm,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: palette.railSoft,
  },
  iaHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  iaHeader: {
    fontSize: type.xs,
    fontWeight: type.bold,
    letterSpacing: type.trackEyebrow,
    textTransform: 'uppercase',
  },
  iaActions: {
    flexDirection: 'row',
    gap: space.md,
  },
  iaActionText: {
    fontSize: type.sm,
    fontWeight: type.semi,
    color: palette.cobaltDeep,
  },
  iaActionDisabled: {
    color: palette.inkMute,
  },
  iaBody: {
    flexDirection: 'row',
    gap: space.md,
    marginBottom: space.sm,
  },
  iaCol: {
    flex: 1,
    gap: space.xs,
  },
  iaField: {
    gap: 2,
  },
  iaLabel: {
    fontSize: 10,
    fontWeight: type.bold,
    letterSpacing: 0.5,
    color: palette.inkMute,
    textTransform: 'uppercase',
  },
  iaValue: {
    fontSize: type.sm,
    color: palette.ink,
    lineHeight: 18,
  },
  iaDiscount: {
    width: 76,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.paperSunk,
    borderRadius: radius.sm,
    paddingVertical: space.xs,
  },
  iaDiscountLabel: {
    fontSize: 10,
    color: palette.inkMute,
    fontWeight: type.semi,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  iaDiscountValue: {
    fontSize: type.xl,
    fontWeight: type.bold,
    fontVariant: ['tabular-nums'],
  },
  iaSeasonality: {
    backgroundColor: palette.cobaltTint,
    padding: space.sm,
    borderRadius: radius.sm,
    gap: 2,
  },
  iaSeasonalityText: {
    fontSize: type.sm,
    color: palette.cobaltDeep,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  iaEmpty: {
    fontSize: type.sm,
    color: palette.inkMute,
    fontStyle: 'italic',
  },
  iaMeta: {
    fontSize: 10,
    color: palette.inkMute,
    marginTop: space.xs,
    fontStyle: 'italic',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xxl,
  },
  emptyTitle: {
    fontSize: type.lg,
    fontWeight: type.bold,
    color: palette.ink,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: type.md,
    color: palette.inkSoft,
    textAlign: 'center',
    marginTop: space.xs,
  },
});
