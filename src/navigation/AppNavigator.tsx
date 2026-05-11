import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import DashboardScreen from '../screens/DashboardScreen';
import WarehouseMapScreen from '../screens/WarehouseMapScreen';
import AlertsScreen from '../screens/AlertsScreen';
import ProductsStack from './stacks/ProductsStack';
import BatchesStack from './stacks/BatchesStack';
import { palette, type as t } from '../theme/tokens';

const Drawer = createDrawerNavigator();

export default function AppNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: palette.paper,
          borderBottomWidth: 1,
          borderBottomColor: palette.rail,
          shadowOpacity: 0,
          elevation: 0,
        },
        headerTintColor: palette.ink,
        headerTitleStyle: {
          fontWeight: t.semi,
          fontSize: t.lg,
          letterSpacing: t.trackTight,
        },
        drawerStyle: {
          backgroundColor: palette.paper,
          borderRightColor: palette.rail,
          borderRightWidth: 1,
        },
        drawerActiveTintColor: palette.cobaltDeep,
        drawerInactiveTintColor: palette.inkSoft,
        drawerActiveBackgroundColor: palette.cobaltTint,
        drawerLabelStyle: {
          fontSize: t.md,
          fontWeight: t.medium,
          marginLeft: -8,
        },
        drawerItemStyle: {
          borderRadius: 8,
          paddingHorizontal: 4,
        },
        sceneContainerStyle: {
          backgroundColor: palette.frost,
        },
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Panel KPI' }} />
      <Drawer.Screen name="Alerts" component={AlertsScreen} options={{ title: 'Alertas' }} />
      <Drawer.Screen name="Products" component={ProductsStack} options={{ title: 'Catálogo' }} />
      <Drawer.Screen name="Batches" component={BatchesStack} options={{ title: 'Movimientos · Lotes' }} />
      <Drawer.Screen name="Map" component={WarehouseMapScreen} options={{ title: 'Mapa del Almacén' }} />
    </Drawer.Navigator>
  );
}
