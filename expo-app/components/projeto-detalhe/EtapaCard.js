import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';

export default function EtapaCard({ etapa }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'concluida':
        return { bg: '#E8F5E9', border: '#4CAF50', text: '#4CAF50', icon: '✓' };
      case 'em_andamento':
        return { bg: '#E3F2FD', border: '#1976D2', text: '#1976D2', icon: '●' };
      case 'pendente':
        return { bg: '#FFF3E0', border: '#F57C00', text: '#F57C00', icon: '⏳' };
      default:
        return { bg: '#F5F5F5', border: '#999', text: '#999', icon: '○' };
    }
  };

  const colors = getStatusColor(etapa.status);

  return (
    <View style={styles.container}>
      <View style={[styles.etapaNumber, { backgroundColor: colors.border }]}>
        <Text style={styles.numero}>{etapa.numero}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.nome}>{etapa.nome}</Text>
        <View style={styles.tarefasRow}>
          <Text style={styles.tarefasText}>
            {etapa.tarefasConcluidas}/{etapa.tarefasTotal} tarefas
          </Text>
          <Text style={styles.percentual}>{etapa.progresso}%</Text>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${etapa.progresso}%`,
                backgroundColor: colors.border,
              },
            ]}
          />
        </View>

        {etapa.dataConclucao && (
          <Text style={styles.info}>{etapa.dataConclucao}</Text>
        )}
        {etapa.ultimaAtualizado && (
          <Text style={styles.info}>● {etapa.ultimaAtualizado}</Text>
        )}

        <TouchableOpacity style={styles.verTarefas}>
          <Text style={styles.verTarefasText}>Ver tarefas ></Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
        <Text style={[styles.statusText, { color: colors.text }]}>
          {etapa.status === 'concluida'
            ? 'Concluída'
            : etapa.status === 'em_andamento'
              ? 'Em andamento'
              : 'Pendente'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    marginVertical: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#2C3E7F',
    gap: 12,
  },
  etapaNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numero: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
  content: {
    flex: 1,
  },
  nome: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 6,
  },
  tarefasRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  tarefasText: {
    fontSize: 11,
    color: '#999',
  },
  percentual: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
  },
  info: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  verTarefas: {
    marginTop: 4,
  },
  verTarefasText: {
    fontSize: 11,
    color: '#2C3E7F',
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
});
