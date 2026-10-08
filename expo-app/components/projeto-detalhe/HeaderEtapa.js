import { Text, View, StyleSheet } from 'react-native';

export default function HeaderEtapa({ etapa }) {
  const nome = etapa.name || etapa.nome || 'Etapa';
  const concluidas = etapa.tarefasConcluidas ?? 0;
  const total = etapa.tarefasTotal ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.etapaIndicator}>
        <Text style={styles.etapaIcon}>●</Text>
        <Text style={styles.etapaNome}>{nome}</Text>
      </View>
      <Text style={styles.contador}>
        {concluidas}/{total} CONCLUÍDAS
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginTop: 8,
  },
  etapaIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  etapaIcon: {
    fontSize: 16,
    color: '#2C3E7F',
  },
  etapaNome: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  contador: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
  },
});
