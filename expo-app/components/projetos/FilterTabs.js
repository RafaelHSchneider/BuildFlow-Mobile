import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView } from 'react-native';

const FILTERS = [
  { id: 'todos', label: 'Todos (5)', count: 5 },
  { id: 'em_andamento', label: 'Em andamento (2)', count: 2 },
  { id: 'pendente', label: 'Pendente (2)', count: 2 },
  { id: 'concluido', label: 'Concluído', count: 1 },
];

export default function FilterTabs({ activeFilter, onFilterChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {FILTERS.map((filter) => (
        <TouchableOpacity
          key={filter.id}
          style={[
            styles.tab,
            activeFilter === filter.id && styles.tabActive,
          ]}
          onPress={() => onFilterChange(filter.id)}
        >
          <Text
            style={[
              styles.tabLabel,
              activeFilter === filter.id && styles.tabLabelActive,
            ]}
          >
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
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
