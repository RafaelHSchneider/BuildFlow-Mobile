import { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, BackHandler } from 'react-native';
import { useAuth, useSync } from '../hooks';
import Login from '../../screens/Login';
import Dashboard from '../../screens/Dashboard';
import Projetos from '../../screens/Projetos';
import ProjetoDetalhe from '../../screens/ProjetoDetalhe';
import Clientes from '../../screens/Clientes';
import Usuarios from '../../screens/Usuarios';
import Materiais from '../../screens/Materiais';
import Sidebar from '../../components/Sidebar';
import SyncStatusBar from '../../components/SyncStatusBar';

export default function RootNavigator() {
  const { isLoggedIn, isInitializing, logout } = useAuth();
  const { syncNow } = useSync();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('Dashboard');
  const [selectedProjeto, setSelectedProjeto] = useState(null);

  // Dispara sincronização inicial ao realizar login
  useEffect(() => {
    if (isLoggedIn) {
      syncNow();
    }
  }, [isLoggedIn, syncNow]);

  // Gerenciamento do botão de voltar nativo (Android)
  useEffect(() => {
    const handleHardwareBackPress = () => {
      if (sidebarOpen) {
        setSidebarOpen(false);
        return true;
      }
      if (currentRoute === 'ProjetoDetalhe') {
        setSelectedProjeto(null);
        setCurrentRoute('Projetos');
        return true;
      }
      if (currentRoute !== 'Dashboard') {
        setCurrentRoute('Dashboard');
        return true;
      }
      return false;
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleHardwareBackPress
    );

    return () => backSubscription.remove();
  }, [sidebarOpen, currentRoute]);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
      </View>
    );
  }

  if (!isLoggedIn) {
    return <Login />;
  }

  const handleNavigate = (route) => {
    setCurrentRoute(route);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    setCurrentRoute('Dashboard');
  };

  const renderScreen = () => {
    switch (currentRoute) {
      case 'Dashboard':
        return (
          <Dashboard
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      case 'Projetos':
        return (
          <Projetos
            onMenuPress={() => setSidebarOpen(true)}
            onProjetoPress={(projeto) => {
              setSelectedProjeto(projeto);
              setCurrentRoute('ProjetoDetalhe');
            }}
          />
        );
      case 'ProjetoDetalhe':
        return (
          <ProjetoDetalhe
            projeto={selectedProjeto}
            onBackPress={() => {
              setSelectedProjeto(null);
              setCurrentRoute('Projetos');
            }}
          />
        );
      case 'Clientes':
        return (
          <Clientes
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      case 'Usuarios':
        return (
          <Usuarios
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      case 'Materiais':
        return (
          <Materiais
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      default:
        return (
          <Dashboard
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
    }
  };

  return (
    <>
      <SyncStatusBar />
      {renderScreen()}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={handleNavigate}
        currentRoute={currentRoute}
        onLogout={handleLogout}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
