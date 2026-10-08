import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function ObraCard({ obra }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'em_andamento':
        return { bg: '#E3F2FD', color: '#1976D2', label: '● Em andamento' };
      case 'pendente':
        return { bg: '#FFF3E0', color: '#F57C00', label: '● Pendência' };
      case 'concluido':
        return { bg: '#E8F5E9', color: '#388E3C', label: '● Concluído' };
      default:
        return { bg: '#E0E0E0', color: '#666', label: status };
    }
  };

  const statusInfo = getStatusColor(obra.status);

  const getProgressColor = (progresso) => {
    if (progresso < 50) return '#2C3E7F';
    if (progresso < 80) return '#FFA500';
    return '#4CAF50';
  };

  return (
    <View style={styles.obraCard}>
      {/* Header */}
      <View style={styles.obraHeader}>
        <Text style={styles.obraNome}>{obra.nome}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.obraInfo}>
        <View style={styles.infoRow}>
          <AppIcon name="briefcase" size={14} color="#64748B" />
          <Text style={styles.infoText}>{obra.construtora}</Text>
        </View>
        <View style={styles.infoRow}>
          <AppIcon name="person" size={14} color="#64748B" />
          <Text style={styles.infoText}>{obra.engenheiro}</Text>
        </View>
      </View>

      {/* Progresso */}
      {obra.progresso && (
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progresso global</Text>
            <Text style={styles.progressPercent}>{obra.progresso}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${obra.progresso}%`, backgroundColor: getProgressColor(obra.progresso) },
              ]}
            />
          </View>
        </View>
      )}

      {/* Data */}
      {obra.inicioAtrasado && (
        <View style={styles.dataContainer}>
          <Text style={styles.dataLabel}>Início previsto</Text>
          <Text style={styles.dataValue}>{obra.inicioAtrasado}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  obraCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  obraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  obraNome: {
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
  obraInfo: {
    gap: 8,
    marginBottom: 12,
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
  progressContainer: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    color: '#999',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  dataContainer: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  dataLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2,
  },
  dataValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E7F',
  },
});
