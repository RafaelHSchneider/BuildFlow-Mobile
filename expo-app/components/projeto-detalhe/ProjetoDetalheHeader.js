import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function ProjetoDetalheHeader({ onBackPress, projeto }) {
  const normalizeStatus = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'concluido' || s === 'concluído') {
      return 'concluido';
    }
    if (s === 'in_progress' || s === 'em_andamento') {
      return 'em_andamento';
    }
    return 'pendente';
  };

  const currentStatus = normalizeStatus(projeto?.status);

  const getStatusTextColor = (status) => {
    switch (status) {
      case 'em_andamento':
        return '#1976D2';
      case 'concluido':
        return '#388E3C';
      case 'pendente':
      default:
        return '#F57C00';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'em_andamento':
        return 'EM ANDAMENTO';
      case 'concluido':
        return 'CONCLUÍDO';
      case 'pendente':
      default:
        return 'PENDÊNCIA';
    }
  };

  const nome = projeto?.name || projeto?.nome || 'Obra';

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={onBackPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <AppIcon name="back" size={26} color="#2C3E7F" />
        </TouchableOpacity>
        <View style={styles.statusBadge} />
      </View>
      <View style={styles.statusLabel}>
        <Text
          style={[
            styles.statusText,
            { color: getStatusTextColor(currentStatus) },
          ]}
        >
          {getStatusLabel(currentStatus)}
        </Text>
      </View>
      <Text style={styles.title}>{nome}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F5F7FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backIcon: {
    fontSize: 28,
    color: '#2C3E7F',
  },
  statusBadge: {
    flex: 1,
  },
  statusLabel: {
    marginBottom: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E7F',
  },
});
