import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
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

export default function TarefaCard({
  tarefa,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  const isConcluida = Boolean(tarefa.completion_date) || tarefa.status === 'concluida';

  const titulo = tarefa.name || tarefa.titulo;
  const descricao = tarefa.description || tarefa.descricao;
  const etapaNome = tarefa.phase_name || tarefa.etapaNome;
  const prazo = formatDate(tarefa.estimated_date || tarefa.prazo);
  const dataConclusao = formatDate(tarefa.completion_date || tarefa.dataConclucao);

  const getStatusStyle = () => {
    if (isConcluida) {
      return {
        bg: '#F0FDF4',
        border: '#DCFCE7',
        iconColor: '#16A34A',
        textColor: '#16A34A',
      };
    }
    return {
      bg: '#FFF',
      border: '#E2E8F0',
      iconColor: '#94A3B8',
      textColor: '#475569',
    };
  };

  const statusStyle = getStatusStyle();

  return (
    <View style={[styles.container, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
      <View style={styles.header}>
        <View style={styles.statusSection}>
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => onToggleStatus && onToggleStatus(tarefa)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <View
              style={[
                styles.iconCircle,
                isConcluida && styles.iconCircleChecked,
              ]}
            >
              {isConcluida ? (
                <AppIcon name="checkmark" size={13} color="#FFF" />
              ) : null}
            </View>
          </TouchableOpacity>

          <Text
            style={[
              styles.titulo,
              isConcluida && styles.tituloStrikethrough,
            ]}
          >
            {titulo}
          </Text>
        </View>

        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onEdit(tarefa)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppIcon name="edit" size={16} color="#64748B" />
            </TouchableOpacity>
          )}

          {onDelete && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onDelete(tarefa)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppIcon name="delete" size={16} color="#DC2626" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {descricao ? (
        <Text style={styles.descricaoText}>{descricao}</Text>
      ) : null}

      <View style={styles.footerRow}>
        <View style={styles.info}>
          {prazo && (
            <View style={styles.infoBadge}>
              <AppIcon name="calendar" size={12} color="#64748B" />
              <Text style={styles.infoText}>Prazo: {prazo}</Text>
            </View>
          )}
          {dataConclusao && (
            <View style={styles.infoBadge}>
              <AppIcon name="checkmark-circle" size={12} color="#16A34A" />
              <Text style={styles.infoText}>Concluída: {dataConclusao}</Text>
            </View>
          )}
        </View>

        {etapaNome ? (
          <View style={styles.tags}>
            <View style={styles.tag}>
              <Text style={styles.tagText} numberOfLines={1}>
                {etapaNome}
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  statusSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleButton: {
    padding: 2,
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  iconCircleChecked: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  statusIcon: {
    fontSize: 13,
    fontWeight: '800',
  },
  titulo: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  tituloStrikethrough: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  actionBtn: {
    padding: 4,
  },
  actionIcon: {
    fontSize: 15,
  },
  descricaoText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
    marginLeft: 32,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: 32,
    flexWrap: 'wrap',
    gap: 8,
  },
  info: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 11,
    color: '#64748B',
  },
  tags: {
    flexDirection: 'row',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    maxWidth: 160,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2C3E7F',
  },
});
