import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';

export default function ProjetoDetalheHeader({ onBackPress, projeto }) {
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'em_andamento':
        return '#E3F2FD';
      case 'concluido':
        return '#E8F5E9';
      case 'pendente':
        return '#FFF3E0';
      default:
        return '#F5F5F5';
    }
  };

  const getStatusTextColor = (status) => {
    switch (status) {
      case 'em_andamento':
        return '#1976D2';
      case 'concluido':
        return '#388E3C';
      case 'pendente':
        return '#F57C00';
      default:
        return '#666';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'em_andamento':
        return 'EM ANDAMENTO';
      case 'concluido':
        return 'CONCLUÍDO';
      case 'pendente':
        return 'PENDÊNCIA';
      default:
        return status;
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={onBackPress}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.statusBadge} />
      </View>
      <View style={styles.statusLabel}>
        <Text
          style={[
            styles.statusText,
            { color: getStatusTextColor(projeto.status) },
          ]}
        >
          {getStatusLabel(projeto.status)}
        </Text>
      </View>
      <Text style={styles.title}>{projeto.nome}</Text>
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
