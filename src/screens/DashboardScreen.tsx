import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Dimensions, ActivityIndicator, Text } from 'react-native';
import { useDashboardStore } from '../store/dashboardStore';
import { PieChart } from 'react-native-chart-kit';
import { palette, space, type, radius } from '../theme/tokens';
import Surface from '../components/ui/Surface';
import Stat from '../components/ui/Stat';
import ScreenHeader from '../components/ui/ScreenHeader';
import EmptyState from '../components/ui/EmptyState';

const CHART_LADDER = [
  palette.chart1,
  palette.chart2,
  palette.chart3,
  palette.chart4,
  palette.chart5,
  palette.chart6,
];

export default function DashboardScreen() {
  const { kpis, stockByCategory, loading, fetchDashboardData } = useDashboardStore();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.cobalt} />
      </View>
    );
  }

  const screenWidth = Dimensions.get('window').width;
  const totalCount = stockByCategory.reduce((s, c) => s + c.count, 0);

  const chartData = stockByCategory.map((item, idx) => ({
    name: item.category,
    population: item.count,
    color: CHART_LADDER[idx % CHART_LADDER.length],
    legendFontColor: palette.inkSoft,
    legendFontSize: 12,
  }));

  const flowDelta = kpis.inputsThisMonth - kpis.outputsThisMonth;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: space.xxxl }}>
      <ScreenHeader
        eyebrow="Panel general"
        title="Estado del almacén"
        subtitle="Resumen de stock, flujo del mes y distribución por categoría."
      />

      {/* HERO STAT — totalStock dominates */}
      <View style={styles.heroWrap}>
        <Stat
          eyebrow="Stock total en almacén"
          value={kpis.totalStock.toLocaleString('es-AR')}
          caption="unidades activas en todos los lotes"
          tone="cobalt"
          hero
        />
      </View>

      {/* Flow row — entradas vs salidas, with delta */}
      <View style={styles.gridRow}>
        <Stat
          eyebrow="Entradas (mes)"
          value={kpis.inputsThisMonth.toLocaleString('es-AR')}
          tone="mint"
          style={styles.gridItem}
        />
        <Stat
          eyebrow="Salidas (mes)"
          value={kpis.outputsThisMonth.toLocaleString('es-AR')}
          tone="default"
          style={styles.gridItem}
        />
      </View>

      <Surface variant="paper" style={styles.deltaRow}>
        <View style={styles.deltaLeft}>
          <Text style={styles.deltaEyebrow}>Flujo neto del mes</Text>
          <Text
            style={[
              styles.deltaValue,
              { color: flowDelta >= 0 ? palette.mintInk : palette.emberInk },
            ]}
          >
            {flowDelta >= 0 ? '+' : ''}
            {flowDelta.toLocaleString('es-AR')}
          </Text>
        </View>
        <View style={styles.deltaRight}>
          <Text style={styles.deltaCaption}>Salidas proyectadas</Text>
          <Text style={styles.deltaProjected}>
            {kpis.projectedOutputs.toLocaleString('es-AR')}
          </Text>
        </View>
      </Surface>

      {/* Category breakdown */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionEyebrow}>Distribución</Text>
        <Text style={styles.sectionTitle}>Inventario por categoría</Text>
      </View>

      {chartData.length > 0 ? (
        <Surface variant="paper" padded={false} style={styles.chartCard}>
          <View style={styles.chartInner}>
            <PieChart
              data={chartData}
              width={screenWidth - space.lg * 2 - space.base * 2}
              height={200}
              chartConfig={{
                backgroundColor: palette.paper,
                backgroundGradientFrom: palette.paper,
                backgroundGradientTo: palette.paper,
                color: (opacity = 1) => `rgba(15, 39, 72, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(63, 87, 117, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="0"
              absolute
              hasLegend={false}
            />
          </View>

          <View style={styles.legend}>
            {chartData.map((c, idx) => {
              const pct = totalCount > 0 ? Math.round((c.population / totalCount) * 100) : 0;
              return (
                <View key={c.name} style={styles.legendRow}>
                  <View style={[styles.legendSwatch, { backgroundColor: c.color }]} />
                  <Text style={styles.legendName} numberOfLines={1}>{c.name}</Text>
                  <Text style={styles.legendCount}>{c.population.toLocaleString('es-AR')}</Text>
                  <Text style={styles.legendPct}>{pct}%</Text>
                </View>
              );
            })}
          </View>
        </Surface>
      ) : (
        <View style={{ paddingHorizontal: space.lg }}>
          <EmptyState
            title="Aún no hay datos por categoría"
            hint="Registra productos y movimientos para ver la distribución del inventario."
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.frost,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.frost,
  },
  heroWrap: {
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  gridRow: {
    flexDirection: 'row',
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  gridItem: {
    flex: 1,
  },
  deltaRow: {
    flexDirection: 'row',
    marginHorizontal: space.lg,
    marginTop: space.md,
    alignItems: 'center',
    paddingVertical: space.md,
    paddingHorizontal: space.base,
  },
  deltaLeft: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: palette.rail,
    paddingRight: space.base,
  },
  deltaRight: {
    flex: 1,
    paddingLeft: space.base,
  },
  deltaEyebrow: {
    fontSize: type.xs,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    color: palette.inkMute,
    textTransform: 'uppercase',
  },
  deltaValue: {
    fontSize: type.xl,
    fontWeight: type.bold,
    fontVariant: ['tabular-nums'],
    letterSpacing: type.trackTight,
    marginTop: 2,
  },
  deltaCaption: {
    fontSize: type.xs,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    color: palette.inkMute,
    textTransform: 'uppercase',
  },
  deltaProjected: {
    fontSize: type.xl,
    fontWeight: type.bold,
    color: palette.ink,
    fontVariant: ['tabular-nums'],
    letterSpacing: type.trackTight,
    marginTop: 2,
  },
  sectionHead: {
    paddingHorizontal: space.lg,
    paddingTop: space.xl,
    paddingBottom: space.md,
  },
  sectionEyebrow: {
    fontSize: type.xs,
    fontWeight: type.semi,
    letterSpacing: type.trackEyebrow,
    color: palette.cobalt,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: type.xl,
    fontWeight: type.bold,
    color: palette.ink,
    letterSpacing: type.trackTight,
    marginTop: 2,
  },
  chartCard: {
    marginHorizontal: space.lg,
    overflow: 'hidden',
  },
  chartInner: {
    paddingTop: space.base,
    paddingHorizontal: space.base,
    alignItems: 'center',
  },
  legend: {
    borderTopWidth: 1,
    borderTopColor: palette.rail,
    paddingHorizontal: space.base,
    paddingVertical: space.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.railSoft,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginRight: space.md,
  },
  legendName: {
    flex: 1,
    fontSize: type.md,
    color: palette.ink,
    fontWeight: type.medium,
  },
  legendCount: {
    fontSize: type.md,
    color: palette.inkSoft,
    fontVariant: ['tabular-nums'],
    fontWeight: type.semi,
    marginRight: space.md,
  },
  legendPct: {
    fontSize: type.sm,
    color: palette.inkMute,
    fontVariant: ['tabular-nums'],
    width: 40,
    textAlign: 'right',
  },
});
