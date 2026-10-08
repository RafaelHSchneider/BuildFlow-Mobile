import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function MateriaisTitle({ onNovoMaterialPress }) {
  return (
    <View style={styles.titleContainer}>
      <View style={styles.titleContent}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Materiais</Text>
          <Text style={styles.subtitle}>Gestão de insumos, unidades e controle de estoque</Text>
        </View>
        <TouchableOpacity style={styles.novoButton} onPress={onNovoMaterialPress} activeOpacity={0.8}>
          <Text style={styles.buttonIcon}>+</Text>
          <Text style={styles.buttonText}>Novo Material</Text>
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
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#999',
  },
  novoButton: {
    backgroundColor: '#2C3E7F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  buttonIcon: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: '700',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
