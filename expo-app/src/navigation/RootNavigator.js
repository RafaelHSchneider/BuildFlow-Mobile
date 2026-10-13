import { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, BackHandler } from 'react-native';
import { useAuth, useSync } from '../hooks';
import Login from '../../screens/Login';

// Telas do Módulo Admin
import Dashboard from '../../screens/Dashboard';
import Projetos from '../../screens/Projetos';
import Clientes from '../../screens/Clientes';
import Usuarios from '../../screens/Usuarios';
import Materiais from '../../screens/Materiais';

// Telas do Módulo Engenheiro
import EngineerDashboard from '../../screens/engineer/EngineerDashboard';
import EngineerObras from '../../screens/engineer/EngineerObras';
import EngineerMateriais from '../../screens/engineer/EngineerMateriais';
import EngineerClientes from '../../screens/engineer/EngineerClientes';
import EngineerPerfil from '../../screens/engineer/EngineerPerfil';

// Telas Compartilhadas (Operacional da Obra)
import ProjetoDetalhe from '../../screens/ProjetoDetalhe';

import Sidebar from '../../components/Sidebar';
import SyncStatusBar from '../../components/SyncStatusBar';

export default function RootNavigator() {
  const { isLoggedIn, isInitializing, logout, role, activeModule } = useAuth();
  const { syncNow } = useSync();

  const isEngineer = activeModule === 'engineer' || role === 'ENGINEER';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(
    role === 'ENGINEER' ? 'EngineerDashboard' : 'Dashboard'
  );
  const [selectedProjeto, setSelectedProjeto] = useState(null);

  // Ajusta a rota padrão quando o perfil ou módulo mudar
  useEffect(() => {
    if (isLoggedIn) {
      if (isEngineer) {
        if (
          currentRoute === 'Dashboard' ||
          currentRoute === 'Projetos' ||
          currentRoute === 'Materiais' ||
          currentRoute === 'Usuarios'
        ) {
          setCurrentRoute('EngineerDashboard');
        }
      } else {
        if (
          currentRoute === 'EngineerDashboard' ||
          currentRoute === 'EngineerObras' ||
          currentRoute === 'EngineerMateriais' ||
          currentRoute === 'EngineerPerfil'
        ) {
          setCurrentRoute('Dashboard');
        }
      }
    }
  }, [isLoggedIn, isEngineer, currentRoute]);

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
        setCurrentRoute(isEngineer ? 'EngineerObras' : 'Projetos');
        return true;
      }
      const homeRoute = isEngineer ? 'EngineerDashboard' : 'Dashboard';
      if (currentRoute !== homeRoute) {
        setCurrentRoute(homeRoute);
        return true;
      }
      return false;
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleHardwareBackPress
    );

    return () => backSubscription.remove();
  }, [sidebarOpen, currentRoute, isEngineer]);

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
    // Validação de segurança: Engenheiro não acessa rotas restritas do admin no backend
    if (role === 'ENGINEER') {
      if (route === 'Usuarios' || route === 'Dashboard') {
        setCurrentRoute('EngineerDashboard');
        setSidebarOpen(false);
        return;
      }
      if (route === 'Materiais') {
        setCurrentRoute('EngineerMateriais');
        setSidebarOpen(false);
        return;
      }
      if (route === 'Projetos') {
        setCurrentRoute('EngineerObras');
        setSidebarOpen(false);
        return;
      }
    }

    setCurrentRoute(route);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    setCurrentRoute(role === 'ENGINEER' ? 'EngineerDashboard' : 'Dashboard');
  };

  const renderScreen = () => {
    switch (currentRoute) {
      // Rotas do Módulo do Engenheiro
      case 'EngineerDashboard':
        return (
          <EngineerDashboard
            onMenuPress={() => setSidebarOpen(true)}
            onNavigate={handleNavigate}
            onProjetoPress={(projeto) => {
              setSelectedProjeto(projeto);
              setCurrentRoute('ProjetoDetalhe');
            }}
          />
        );
      case 'EngineerObras':
        return (
          <EngineerObras
            onMenuPress={() => setSidebarOpen(true)}
            onProjetoPress={(projeto) => {
              setSelectedProjeto(projeto);
              setCurrentRoute('ProjetoDetalhe');
            }}
          />
        );
      case 'EngineerMateriais':
        return (
          <EngineerMateriais
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      case 'EngineerClientes':
        return (
          <EngineerClientes
            onMenuPress={() => setSidebarOpen(true)}
          />
        );
      case 'EngineerPerfil':
        return (
          <EngineerPerfil
            onMenuPress={() => setSidebarOpen(true)}
          />
        );

      // Rotas do Módulo Administrativo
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

      // Tela Compartilhada (Diário Operacional da Obra)
      case 'ProjetoDetalhe':
        return (
          <ProjetoDetalhe
            projeto={selectedProjeto}
            onBackPress={() => {
              setSelectedProjeto(null);
              setCurrentRoute(isEngineer ? 'EngineerObras' : 'Projetos');
            }}
          />
        );

      default:
        return isEngineer ? (
          <EngineerDashboard
            onMenuPress={() => setSidebarOpen(true)}
            onNavigate={handleNavigate}
            onProjetoPress={(projeto) => {
              setSelectedProjeto(projeto);
              setCurrentRoute('ProjetoDetalhe');
            }}
          />
        ) : (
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
