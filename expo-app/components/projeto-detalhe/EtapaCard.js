import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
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

export default function EtapaCard({
  etapa,
  index = 0,
  onEdit,
  onDelete,
  onVerTarefas,
}) {
  const normalizeStatus = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'concluida' || s === 'concluída') {
      return 'concluida';
    }
    if (s === 'in_progress' || s === 'em_andamento') {
      return 'em_andamento';
    }
    return 'pendente';
  };

  const currentStatus = normalizeStatus(etapa.status);

  const getStatusColor = (status) => {
    switch (status) {
      case 'concluida':
        return { bg: '#E8F5E9', border: '#4CAF50', text: '#4CAF50', label: 'Concluída' };
      case 'em_andamento':
        return { bg: '#E3F2FD', border: '#1976D2', text: '#1976D2', label: 'Em andamento' };
      case 'pendente':
      default:
        return { bg: '#FFF3E0', border: '#F57C00', text: '#F57C00', label: 'Pendente' };
    }
  };

  const colors = getStatusColor(currentStatus);

  const tarefasConcluidas = etapa.tarefasConcluidas ?? 0;
  const tarefasTotal = etapa.tarefasTotal ?? 0;
  const progresso = etapa.progresso ?? (tarefasTotal > 0 ? Math.round((tarefasConcluidas / tarefasTotal) * 100) : (currentStatus === 'concluida' ? 100 : 0));

  const formattedStart = formatDate(etapa.start_date);
  const formattedCompletion = formatDate(etapa.completion_date || etapa.dataConclucao);

  const numeroExibicao = etapa.numero || String(index + 1).padStart(2, '0');
  const nomeExibicao = etapa.name || etapa.nome;

  return (
    <View style={styles.container}>
      <View style={[styles.etapaNumber, { backgroundColor: colors.border }]}>
        <Text style={styles.numero}>{numeroExibicao}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.nome} numberOfLines={2}>
            {nomeExibicao}
          </Text>

          <View style={styles.topRightActions}>
            <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
              <Text style={[styles.statusText, { color: colors.text }]}>
                {colors.label}
              </Text>
            </View>

            {onEdit && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onEdit(etapa)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <AppIcon name="edit" size={16} color="#64748B" />
              </TouchableOpacity>
            )}

            {onDelete && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onDelete(etapa)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <AppIcon name="delete" size={16} color="#DC2626" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {etapa.description || etapa.descricao ? (
          <Text style={styles.descricao} numberOfLines={2}>
            {etapa.description || etapa.descricao}
          </Text>
        ) : null}

        <View style={styles.tarefasRow}>
          <Text style={styles.tarefasText}>
            {tarefasConcluidas}/{tarefasTotal} tarefas concluídas
          </Text>
          <Text style={styles.percentual}>{progresso}%</Text>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(100, Math.max(0, progresso))}%`,
                backgroundColor: colors.border,
              },
            ]}
          />
        </View>

        <View style={styles.datesRow}>
          {formattedStart && (
            <Text style={styles.info}>Início: {formattedStart}</Text>
          )}
          {formattedCompletion && (
            <Text style={styles.info}>Conclusão: {formattedCompletion}</Text>
          )}
        </View>

        {onVerTarefas && (
          <TouchableOpacity
            style={styles.verTarefas}
            onPress={() => onVerTarefas(etapa)}
          >
            <Text style={styles.verTarefasText}>Ver tarefas</Text>
            <AppIcon name="arrow-forward" size={13} color="#2C3E7F" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    marginVertical: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#2C3E7F',
    gap: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  etapaNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  numero: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 8,
  },
  nome: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  actionBtn: {
    padding: 3,
  },
  actionIcon: {
    fontSize: 15,
  },
  descricao: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  tarefasRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  tarefasText: {
    fontSize: 11,
    color: '#888',
    fontWeight: '500',
  },
  percentual: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  progressBar: {
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
  },
  datesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 4,
  },
  info: {
    fontSize: 10,
    color: '#777',
  },
  verTarefas: {
    marginTop: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verTarefasText: {
    fontSize: 12,
    color: '#2C3E7F',
    fontWeight: '700',
  },
});
