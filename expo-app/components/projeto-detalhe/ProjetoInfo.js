import { Text, View, Image, StyleSheet } from 'react-native';

export default function ProjetoInfo({ projeto }) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContent}>
          <Text style={styles.statusBadge}>● Em andamento</Text>
          <Text style={styles.numero}>{projeto.numero}</Text>
          <Text style={styles.nome}>{projeto.nome}</Text>
          <View style={styles.construtora}>
            <Text style={styles.construturaIcon}>📋</Text>
            <Text style={styles.construtoraText}>{projeto.construtora}</Text>
          </View>
        </View>
        <View style={styles.imagemContainer}>
          <Text style={styles.imagemEmoji}>{projeto.imagem}</Text>
        </View>
      </View>

      <View style={styles.detalhes}>
        <View style={styles.detalheItem}>
          <Text style={styles.detalheIcon}>👤</Text>
          <Text style={styles.detalheLabel}>RESPONSÁVEL</Text>
          <Text style={styles.detalheValue}>{projeto.responsavel}</Text>
        </View>
        <View style={styles.detalheItem}>
          <Text style={styles.detalheIcon}>📅</Text>
          <Text style={styles.detalheLabel}>CRONOGRAMA</Text>
          <Text style={styles.detalheValue}>{projeto.cronograma}</Text>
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
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  textContent: {
    flex: 1,
  },
  statusBadge: {
    fontSize: 11,
    color: '#1976D2',
    fontWeight: '600',
    marginBottom: 4,
  },
  numero: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
  },
  nome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 8,
  },
  construtora: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  construturaIcon: {
    fontSize: 14,
  },
  construtoraText: {
    fontSize: 12,
    color: '#666',
  },
  imagemContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagemEmoji: {
    fontSize: 48,
  },
  detalhes: {
    flexDirection: 'row',
    gap: 16,
  },
  detalheItem: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  detalheIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  detalheLabel: {
    fontSize: 10,
    color: '#999',
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  detalheValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
  },
});
