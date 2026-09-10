import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';

export default function TarefaCard({ tarefa }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'concluida':
        return {
          bg: '#E8F5E9',
          icon: '✓',
          iconColor: '#4CAF50',
          textColor: '#4CAF50',
        };
      case 'em_andamento':
        return {
          bg: '#E3F2FD',
          icon: '◐',
          iconColor: '#1976D2',
          textColor: '#1976D2',
        };
      case 'pendente':
        return {
          bg: '#F5F5F5',
          icon: '○',
          iconColor: '#999',
          textColor: '#999',
        };
      default:
        return {
          bg: '#F5F5F5',
          icon: '○',
          iconColor: '#999',
          textColor: '#999',
        };
    }
  };

  const statusStyle = getStatusStyle(tarefa.status);

  return (
    <TouchableOpacity style={[styles.container, { backgroundColor: statusStyle.bg }]}>
      <View style={styles.header}>
        <View style={styles.statusSection}>
          <Text style={[styles.statusIcon, { color: statusStyle.iconColor }]}>
            {statusStyle.icon}
          </Text>
          <Text
            style={[
              styles.titulo,
              tarefa.status === 'concluida' && styles.tituloStrikethrough,
            ]}
          >
            {tarefa.titulo}
          </Text>
        </View>
      </View>

      <View style={styles.info}>
        {tarefa.dataConclucao && (
          <Text style={styles.infoText}>📅 {tarefa.dataConclucao}</Text>
        )}
        {tarefa.responsavel && (
          <Text style={styles.infoText}>👤 {tarefa.responsavel}</Text>
        )}
        {tarefa.prazo && (
          <Text style={styles.infoText}>🕐 Prazo. {tarefa.prazo}</Text>
        )}
        {tarefa.descricao && (
          <Text style={styles.infoText}>ℹ️ {tarefa.descricao}</Text>
        )}
      </View>

      <View style={styles.tags}>
        <View style={[styles.tag, { backgroundColor: '#E3F2FD' }]}>
          <Text style={[styles.tagText, { color: '#1976D2' }]}>
            {tarefa.etapaNome}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
  },
  header: {
    marginBottom: 8,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  statusIcon: {
    fontSize: 14,
    marginTop: 2,
  },
  titulo: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  tituloStrikethrough: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  info: {
    gap: 4,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 11,
    color: '#666',
  },
  tags: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
