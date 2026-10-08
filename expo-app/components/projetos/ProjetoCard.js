import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function ProjetoCard({ projeto, onPress }) {
  const getStatusColor = (status) => {
    const s = String(status || '').toLowerCase();
    switch (s) {
      case 'in_progress':
      case 'em_andamento':
        return { bg: '#E3F2FD', color: '#1976D2', label: '● Em andamento' };
      case 'pending':
      case 'pendente':
        return { bg: '#FFF3E0', color: '#F57C00', label: '● Pendência' };
      case 'completed':
      case 'concluido':
        return { bg: '#E8F5E9', color: '#388E3C', label: '● Concluído' };
      default:
        return { bg: '#E0E0E0', color: '#666', label: status || 'Pendente' };
    }
  };

  const statusInfo = getStatusColor(projeto.status);
  const nome = projeto.nome || projeto.name;
  const construtora = projeto.construtora || projeto.customer?.name || 'Cliente não atribuído';
  const engenheiro = projeto.engenheiro || projeto.user?.name || 'Engenheiro não atribuído';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.projetoNome}>{nome}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      <View style={styles.info}>
        <View style={styles.infoRow}>
          <AppIcon name="briefcase" size={14} color="#64748B" />
          <Text style={styles.infoText}>{construtora}</Text>
        </View>
        <View style={styles.infoRow}>
          <AppIcon name="person" size={14} color="#64748B" />
          <Text style={styles.infoText}>{engenheiro}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  projetoNome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  info: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoIcon: {
    fontSize: 14,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
  },
});
