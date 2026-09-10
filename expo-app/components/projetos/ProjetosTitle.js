import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

export default function ProjetosTitle({ onNovoProjetoPress }) {
  return (
    <View style={styles.titleContainer}>
      <View style={styles.titleContent}>
        <View>
          <Text style={styles.title}>Projetos</Text>
          <Text style={styles.subtitle}>Gestão executiva de obras e contratos</Text>
        </View>
        <TouchableOpacity style={styles.novoProjetoButton} onPress={onNovoProjetoPress}>
          <Text style={styles.buttonIcon}>+</Text>
          <Text style={styles.buttonText}>Novo Projeto</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  titleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#999',
  },
  novoProjetoButton: {
    backgroundColor: '#2C3E7F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  buttonIcon: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '700',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
