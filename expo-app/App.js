import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import Login from './screens/Login';
import Dashboard from './screens/Dashboard';
import Projetos from './screens/Projetos';
import ProjetoDetalhe from './screens/ProjetoDetalhe';
import Clientes from './screens/Clientes';
import Usuarios from './screens/Usuarios';
import Sidebar from './components/Sidebar';
import { clearAuthToken } from './services/api';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('Dashboard');

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setCurrentRoute('Dashboard');
  };

  const handleLogout = () => {
    clearAuthToken();
    setIsLoggedIn(false);
    setCurrentRoute('Dashboard');
  };

  const handleNavigate = (route) => {
    setCurrentRoute(route);
  };

  if (!isLoggedIn) {
    return (
      <>
        <Login onLoginSuccess={handleLoginSuccess} />
        <StatusBar style="auto" />
      </>
    );
  }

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
              setCurrentRoute('ProjetoDetalhe');
            }}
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
      {renderScreen()}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={handleNavigate}
        currentRoute={currentRoute}
        onLogout={handleLogout}
      />
      <StatusBar style="auto" />
    </>
  );
}
