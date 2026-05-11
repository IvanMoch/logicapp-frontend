import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BatchesScreen from '../../screens/BatchesScreen';
import MovementFormScreen from '../../screens/MovementFormScreen';
import BatchFormScreen from '../../screens/BatchFormScreen';

const Stack = createNativeStackNavigator();

export default function BatchesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BatchesList" component={BatchesScreen} />
      <Stack.Screen name="MovementForm" component={MovementFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="BatchForm" component={BatchFormScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
