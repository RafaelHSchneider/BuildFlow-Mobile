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

export default function ClienteCard({ cliente, onEdit }) {
  let endereco = null;
  if (typeof cliente?.address === 'string') {
    try {
      endereco = JSON.parse(cliente.address);
    } catch {
      endereco = cliente.address;
    }
  } else {
    endereco = cliente?.address;
  }

  return (
    <View style={styles.card}>
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: getCorAvatar(cliente.id) }]}>
          <Text style={styles.avatarText}>{getInitiais(cliente.name)}</Text>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.nome}>{cliente.name}</Text>
        <Text style={styles.email}>{cliente.email}</Text>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => onEdit(cliente)}
      >
        <AppIcon name="edit" size={16} color="#64748B" />
      </TouchableOpacity>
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
    marginBottom: 2,
  },
  cargo: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
  },
  email: {
    fontSize: 12,
    color: '#666',
  },
  editButton: {
    padding: 8,
  },
  editIcon: {
    fontSize: 18,
  },
});
