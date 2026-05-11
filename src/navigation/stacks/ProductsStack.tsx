import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductsScreen from '../../screens/ProductsScreen';
import ProductFormScreen from '../../screens/ProductFormScreen';

const Stack = createNativeStackNavigator();

export default function ProductsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProductsList" component={ProductsScreen} />
      <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
