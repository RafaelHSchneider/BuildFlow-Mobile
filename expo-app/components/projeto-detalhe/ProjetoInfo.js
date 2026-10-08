import { Text, View, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  try {
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

export default function ProjetoInfo({ projeto }) {
  if (!projeto) return null;

  const nome = projeto.name || projeto.nome || 'Obra';
  const numero = projeto.numero || (projeto.id ? `#OBRA-${projeto.id}` : '#OBRA-01');
  const construtora =
    projeto.customer?.name ||
    projeto.customer_name ||
    projeto.construtora ||
    'Cliente não informado';
  const responsavel =
    projeto.user?.name ||
    projeto.user_name ||
    projeto.responsavel ||
    'Responsável não informado';

  let cronograma = projeto.cronograma;
  if (!cronograma) {
    const inicio = formatDate(projeto.start_date);
    const fim = formatDate(projeto.estimated_date || projeto.completion_date);
    if (inicio && fim) {
      cronograma = `${inicio} a ${fim}`;
    } else if (inicio) {
      cronograma = `Início: ${inicio}`;
    } else {
      cronograma = 'Não definido';
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContent}>
          <Text style={styles.numero}>{numero}</Text>
          <Text style={styles.nome}>{nome}</Text>
          <View style={styles.construtora}>
            <AppIcon name="briefcase" size={14} color="#64748B" style={styles.construturaIcon} />
            <Text style={styles.construtoraText} numberOfLines={1}>
              {construtora}
            </Text>
          </View>
        </View>
        <View style={styles.imagemContainer}>
          <AppIcon name="business" size={34} color="#2C3E7F" />
        </View>
      </View>

      <View style={styles.detalhes}>
        <View style={styles.detalheItem}>
          <AppIcon name="person" size={16} color="#2C3E7F" style={styles.detalheIcon} />
          <Text style={styles.detalheLabel}>RESPONSÁVEL</Text>
          <Text style={styles.detalheValue} numberOfLines={1}>
            {responsavel}
          </Text>
        </View>
        <View style={styles.detalheItem}>
          <AppIcon name="calendar" size={16} color="#2C3E7F" style={styles.detalheIcon} />
          <Text style={styles.detalheLabel}>CRONOGRAMA</Text>
          <Text style={styles.detalheValue} numberOfLines={1}>
            {cronograma}
          </Text>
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
    paddingRight: 12,
  },
  numero: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    fontWeight: '600',
  },
  nome: {
    fontSize: 18,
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
    flex: 1,
  },
  imagemContainer: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagemEmoji: {
    fontSize: 40,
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
