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

const MenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: 'Dashboard' },
  { id: 'clientes', label: 'Clientes', icon: 'clientes', route: 'Clientes' },
  { id: 'usuarios', label: 'Usuários', icon: 'usuarios', route: 'Usuarios' },
  { id: 'materiais', label: 'Materiais', icon: 'materiais', route: 'Materiais' },
  { id: 'projetos', label: 'Projetos', icon: 'projetos', route: 'Projetos' },
];

export default function Sidebar({ isOpen, onClose, onNavigate, currentRoute, onLogout }) {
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
              <Text style={styles.logoText}>A</Text>
            </View>
            <Text style={styles.logoName}>BuildFlow</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <AppIcon name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Menu Items */}
          <View style={styles.menuContainer}>
            {MenuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  currentRoute === item.route && styles.menuItemActive,
                ]}
                onPress={() => {
                  onNavigate(item.route);
                  onClose();
                }}
              >
                <AppIcon
                  name={item.icon}
                  size={20}
                  color={currentRoute === item.route ? '#2C3E7F' : '#64748B'}
                  style={styles.menuIcon}
                />
                <Text
                  style={[
                    styles.menuLabel,
                    currentRoute === item.route && styles.menuLabelActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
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
            <Text style={styles.logoutText}>Sair</Text>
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
    width: '70%',
    backgroundColor: '#FFF',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  logoBadge: {
    backgroundColor: '#2C3E7F',
    borderRadius: 6,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  logoName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  closeIcon: {
    fontSize: 20,
    color: '#999',
  },
  menuContainer: {
    flex: 1,
    paddingVertical: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 8,
  },
  menuItemActive: {
    backgroundColor: '#E8EAFF',
  },
  menuIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 15,
    color: '#666',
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
    borderTopColor: '#E0E0E0',
    marginTop: 'auto',
  },
  logoutIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  logoutText: {
    fontSize: 15,
    color: '#FF6B6B',
    fontWeight: '600',
  },
});
