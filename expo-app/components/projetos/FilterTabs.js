import React, { useMemo } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView } from 'react-native';

export const FILTER_CONFIG = [
  { id: 'todos', label: 'Todos' },
  { id: 'em_andamento', label: 'Em andamento' },
  { id: 'pendente', label: 'Pendente' },
  { id: 'concluido', label: 'Concluído' },
];

export const matchProjectStatus = (status, filterId) => {
  if (filterId === 'todos') return true;
  const s = String(status || '').toLowerCase().trim();
  switch (filterId) {
    case 'em_andamento':
      return s === 'in_progress' || s === 'em_andamento';
    case 'pendente':
      return s === 'pending' || s === 'pendente' || !s;
    case 'concluido':
      return s === 'completed' || s === 'concluido' || s === 'concluído';
    default:
      return s === filterId;
  }
};

export default function FilterTabs({ activeFilter, onFilterChange, projetos = [], counts: customCounts }) {
  const counts = useMemo(() => {
    if (customCounts) return customCounts;
    const list = Array.isArray(projetos) ? projetos : [];
    return {
      todos: list.length,
      em_andamento: list.filter((p) => matchProjectStatus(p.status, 'em_andamento')).length,
      pendente: list.filter((p) => matchProjectStatus(p.status, 'pendente')).length,
      concluido: list.filter((p) => matchProjectStatus(p.status, 'concluido')).length,
    };
  }, [projetos, customCounts]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {FILTER_CONFIG.map((filter) => {
        const count = counts[filter.id] ?? 0;
        const isActive = activeFilter === filter.id;

        return (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.tab,
              isActive && styles.tabActive,
            ]}
            onPress={() => onFilterChange(filter.id)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabLabel,
                isActive && styles.tabLabelActive,
              ]}
            >
              {filter.label} ({count})
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginVertical: 12,
  },
  contentContainer: {
    gap: 8,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  tabActive: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  tabLabelActive: {
    color: '#FFF',
  },
});
