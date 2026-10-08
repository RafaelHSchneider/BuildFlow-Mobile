import { Text, View, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function ProgressoGlobal({
  projeto,
  totalTarefas = 0,
  tarefasConcluidas = 0,
}) {
  const total = totalTarefas || projeto?.tarefasTotal || 0;
  const concluidas = tarefasConcluidas || projeto?.tarefasConcluidas || 0;
  const percentual = total > 0
    ? Math.round((concluidas / total) * 100)
    : (projeto?.progressoGlobal ?? 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppIcon name="progresso" size={18} color="#2C3E7F" />
        <Text style={styles.label}>Progresso Global Físico</Text>
      </View>

      <View style={styles.progressoRow}>
        <Text style={styles.percentual}>{percentual}%</Text>
        <Text style={styles.executado}>executado</Text>
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min(100, Math.max(0, percentual))}%` },
          ]}
        />
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoValue}>
            {concluidas} de {total} tarefas concluídas
          </Text>
        </View>
        {projeto?.diasRestantes ? (
          <View style={styles.infoItem}>
            <AppIcon name="time" size={14} color="#64748B" />
            <Text style={styles.infoValue}>
              {projeto.diasRestantes} dias restantes
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  icon: {
    fontSize: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  progressoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 10,
  },
  percentual: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  executado: {
    fontSize: 12,
    color: '#999',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2C3E7F',
    borderRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoIcon: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 12,
    color: '#666',
  },
});
