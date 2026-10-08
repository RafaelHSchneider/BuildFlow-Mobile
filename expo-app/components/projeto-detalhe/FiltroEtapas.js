import { View, TouchableOpacity, Text, StyleSheet, ScrollView } from 'react-native';

export default function FiltroEtapas({ etapas, filtroAtivo, onFiltroChange }) {
  const totalTarefasTodas = etapas.reduce(
    (acc, e) => acc + (e.tarefasTotal || 0),
    0
  );

  const etapasUnique = [
    {
      id: 'todas',
      label: 'Todas as etapas',
      count: totalTarefasTodas,
    },
    ...etapas.map((e) => ({
      id: e.id,
      label: e.name || e.nome,
      count: e.tarefasTotal ?? 0,
    })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {etapasUnique.map((etapa) => (
        <TouchableOpacity
          key={etapa.id}
          style={[
            styles.filtro,
            filtroAtivo === etapa.id && styles.filtroAtivo,
          ]}
          onPress={() => onFiltroChange(etapa.id)}
        >
          <Text
            style={[
              styles.label,
              filtroAtivo === etapa.id && styles.labelAtivo,
            ]}
          >
            {etapa.label}
          </Text>
          {etapa.count > 0 && (
            <Text
              style={[
                styles.badge,
                filtroAtivo === etapa.id && styles.badgeAtivo,
              ]}
            >
              {etapa.count}
            </Text>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  contentContainer: {
    gap: 8,
  },
  filtro: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filtroAtivo: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  labelAtivo: {
    color: '#FFF',
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#666',
  },
  badgeAtivo: {
    color: '#FFF',
  },
});
