import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import AppIcon from './common/AppIcon';
import { useAuth } from '../src/hooks';

const ENGINEER_MENU = [
  { id: 'eng_dash', label: 'Meu Dashboard', icon: 'dashboard', route: 'EngineerDashboard' },
  { id: 'eng_obras', label: 'Minhas Obras', icon: 'obras', route: 'EngineerObras' },
  { id: 'eng_mat', label: 'Tabela de Insumos', icon: 'materiais', route: 'EngineerMateriais' },
  { id: 'eng_cli', label: 'Clientes', icon: 'clientes', route: 'EngineerClientes' },
  { id: 'eng_perfil', label: 'Meu Perfil & CREA', icon: 'perfil', route: 'EngineerPerfil' },
];

const ADMIN_MENU = [
  { id: 'adm_dash', label: 'Dashboard Geral', icon: 'dashboard', route: 'Dashboard' },
  { id: 'adm_proj', label: 'Todas as Obras', icon: 'projetos', route: 'Projetos' },
  { id: 'adm_mat', label: 'Materiais (Gestão)', icon: 'materiais', route: 'Materiais' },
  { id: 'adm_cli', label: 'Clientes', icon: 'clientes', route: 'Clientes' },
  { id: 'adm_usr', label: 'Usuários & Equipe', icon: 'usuarios', route: 'Usuarios' },
];

export default function Sidebar({ isOpen, onClose, onNavigate, currentRoute, onLogout }) {
  const { user, role, isAdmin, activeModule, setActiveModule } = useAuth();

  const isCurrentModuleEngineer = activeModule === 'engineer' || role === 'ENGINEER';
  const menuItems = isCurrentModuleEngineer ? ENGINEER_MENU : ADMIN_MENU;

  const handleToggleModule = (newModule) => {
    setActiveModule(newModule);
    if (newModule === 'engineer') {
      onNavigate('EngineerDashboard');
    } else {
      onNavigate('Dashboard');
    }
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Pressable area to close */}
        <Pressable
          style={styles.overlayPress}
          onPress={onClose}
        />

        {/* Sidebar */}
        <View style={styles.sidebar}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>B</Text>
            </View>
            <View style={styles.logoTitleContainer}>
              <Text style={styles.logoName}>BuildFlow</Text>
              <Text style={styles.logoSub}>Gestão de Obras</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <AppIcon name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Card do Usuário Logado */}
          <View style={styles.userCard}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={1}>
                {user?.name || 'Usuário'}
              </Text>
              <View
                style={[
                  styles.roleBadge,
                  isCurrentModuleEngineer ? styles.engineerBadge : styles.adminBadge,
                ]}
              >
                <AppIcon
                  name={isCurrentModuleEngineer ? 'construct' : 'person'}
                  size={12}
                  color={isCurrentModuleEngineer ? '#2563EB' : '#7C3AED'}
                />
                <Text
                  style={[
                    styles.roleBadgeText,
                    isCurrentModuleEngineer ? styles.engineerBadgeText : styles.adminBadgeText,
                  ]}
                >
                  {isCurrentModuleEngineer
                    ? `ENGENHEIRO${user?.crea ? ` (${user.crea})` : ''}`
                    : 'ADMINISTRADOR'}
                </Text>
              </View>
            </View>
          </View>

          {/* Switch de Módulo (Exclusivo para ADMIN para alternar visão) */}
          {isAdmin && (
            <View style={styles.moduleSwitcher}>
              <Text style={styles.moduleSwitcherLabel}>VISÃO DO SISTEMA:</Text>
              <View style={styles.moduleButtonsRow}>
                <TouchableOpacity
                  style={[
                    styles.moduleBtn,
                    activeModule === 'admin' && styles.moduleBtnActive,
                  ]}
                  onPress={() => handleToggleModule('admin')}
                >
                  <Text
                    style={[
                      styles.moduleBtnText,
                      activeModule === 'admin' && styles.moduleBtnTextActive,
                    ]}
                  >
                    Admin
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.moduleBtn,
                    activeModule === 'engineer' && styles.moduleBtnActive,
                  ]}
                  onPress={() => handleToggleModule('engineer')}
                >
                  <Text
                    style={[
                      styles.moduleBtnText,
                      activeModule === 'engineer' && styles.moduleBtnTextActive,
                    ]}
                  >
                    Engenheiro
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Menu Items */}
          <View style={styles.menuContainer}>
            <Text style={styles.menuSectionTitle}>
              {isCurrentModuleEngineer ? 'MÓDULO DE ENGENHARIA' : 'MÓDULO ADMINISTRATIVO'}
            </Text>

            {menuItems.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuItem,
                    isActive && styles.menuItemActive,
                  ]}
                  onPress={() => {
                    onNavigate(item.route);
                    onClose();
                  }}
                >
                  <AppIcon
                    name={item.icon}
                    size={20}
                    color={isActive ? '#2C3E7F' : '#64748B'}
                    style={styles.menuIcon}
                  />
                  <Text
                    style={[
                      styles.menuLabel,
                      isActive && styles.menuLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => {
              if (onLogout) {
                onLogout();
              }
              onClose();
            }}
          >
            <AppIcon name="logout" size={20} color="#DC2626" style={styles.logoutIcon} />
            <Text style={styles.logoutText}>Encerrar Sessão</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row-reverse',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayPress: {
    flex: 1,
  },
  sidebar: {
    width: '78%',
    backgroundColor: '#FFF',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  logoBadge: {
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logoText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
  },
  logoTitleContainer: {
    flex: 1,
  },
  logoName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2C3E7F',
  },
  logoSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  closeButton: {
    padding: 6,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  engineerBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  engineerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },
  adminBadge: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7C3AED',
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  moduleSwitcher: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  moduleSwitcherLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  moduleButtonsRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    padding: 2,
  },
  moduleBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 4,
  },
  moduleBtnActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  moduleBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  moduleBtnTextActive: {
    color: '#2C3E7F',
    fontWeight: '700',
  },
  menuContainer: {
    flex: 1,
    paddingVertical: 12,
  },
  menuSectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    paddingHorizontal: 16,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 8,
  },
  menuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  menuIcon: {
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  menuLabelActive: {
    color: '#2C3E7F',
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 'auto',
  },
  logoutIcon: {
    marginRight: 12,
  },
  logoutText: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
  },
});
