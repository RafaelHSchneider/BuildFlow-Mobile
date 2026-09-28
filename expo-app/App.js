import { StatusBar } from 'expo-status-bar';
import { AuthProvider, SyncProvider } from './src/context';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <SyncProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </SyncProvider>
    </AuthProvider>
  );
}
