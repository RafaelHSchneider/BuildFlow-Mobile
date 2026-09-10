import { Text, View, StyleSheet } from 'react-native';

export default function ProgressoGlobal({ projeto }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.icon}>📈</Text>
        <Text style={styles.label}>Progresso Global Físico</Text>
      </View>

      <View style={styles.progressoRow}>
        <Text style={styles.percentual}>{projeto.progressoGlobal}%</Text>
        <Text style={styles.executado}>executado</Text>
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${projeto.progressoGlobal}%` },
          ]}
        />
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoValue}>
            {projeto.tarefasConcluidas} de {projeto.tarefasTotal} tarefas concluídas
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>⏱️</Text>
          <Text style={styles.infoValue}>{projeto.diasRestantes} dias restantes</Text>
        </View>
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
    gap: 8,
  },
  infoItem: {
    flex: 1,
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
