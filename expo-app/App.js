import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react';
import { AuthProvider } from './src/context';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
