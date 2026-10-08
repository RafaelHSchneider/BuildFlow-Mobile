import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

const getInitiais = (nome) => {
  if (!nome || typeof nome !== 'string') return '?';
  const palavras = nome.trim().split(/\s+/);
  if (palavras.length === 0 || !palavras[0]) return '?';
  return (palavras[0][0] + (palavras[1] ? palavras[1][0] : '')).toUpperCase();
};

const getCorAvatar = (id) => {
  const cores = ['#2C3E7F', '#1976D2', '#F57C00', '#9C27B0', '#4CAF50'];
  const numId = Number(id) || 0;
  return cores[Math.abs(numId) % cores.length];
};

const getTipoBadgeColor = (role) => {
  return role === 'ADMIN' ? '#2C3E7F' : '#1976D2';
};

const getStatusColor = (isActive) => {
  return isActive ? '#4CAF50' : '#999';
};

const getTipoLabel = (role) => {
  return role === 'ADMIN' ? 'Admin' : 'Engenheiro';
};

export default function UsuarioCard({ usuario, onEdit, onDesativar }) {
  return (
    <View style={styles.card}>
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: getCorAvatar(usuario.id) }]}>
          <Text style={styles.avatarText}>{getInitiais(usuario.name)}</Text>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.nome}>{usuario.name}</Text>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: getTipoBadgeColor(usuario.role) }]}>
            <Text style={styles.badgeText}>{getTipoLabel(usuario.role)}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getStatusColor(usuario.is_active) }]}>
            <Text style={styles.badgeText}>
              {usuario.is_active ? '● Ativo' : '● Inativo'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => onEdit(usuario)}
        >
          <AppIcon name="edit" size={16} color="#64748B" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.desativarButton}
          onPress={() => onDesativar(usuario)}
        >
          <AppIcon name="ban" size={16} color="#DC2626" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  avatarSection: {
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
  infoSection: {
    flex: 1,
  },
  nome: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 6,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },
  actionsSection: {
    flexDirection: 'row',
    gap: 6,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    fontSize: 16,
  },
  desativarButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  desativarIcon: {
    fontSize: 16,
  },
});
