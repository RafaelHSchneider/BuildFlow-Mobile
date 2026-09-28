import { useState, useEffect } from 'react';
import { useAuth, useSync } from '../hooks';
import Login from '../../screens/Login';
import Dashboard from '../../screens/Dashboard';
import Projetos from '../../screens/Projetos';
import ProjetoDetalhe from '../../screens/ProjetoDetalhe';
import Clientes from '../../screens/Clientes';
import Usuarios from '../../screens/Usuarios';
import Sidebar from '../../components/Sidebar';
import SyncStatusBar from '../../components/SyncStatusBar';

export default function RootNavigator() {
  const { isLoggedIn, logout } = useAuth();
  const { syncNow } = useSync();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('Dashboard');

  // Dispara sincronização inicial ao realizar login
  useEffect(() => {
    if (isLoggedIn) {
      syncNow();
    }
  }, [isLoggedIn, syncNow]);

  if (!isLoggedIn) {
    return <Login />;
  }

  const handleNavigate = (route) => {
    setCurrentRoute(route);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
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
            onProjetoPress={() => setCurrentRoute('ProjetoDetalhe')}
          />
        );
      case 'ProjetoDetalhe':
        return (
          <ProjetoDetalhe
            onBackPress={() => setCurrentRoute('Projetos')}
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
