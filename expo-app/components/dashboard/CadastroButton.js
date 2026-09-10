import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function CadastroButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.cadastroButton} onPress={onPress}>
      <Text style={styles.cadastroText}>+ Cadastrar Nova Obra</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cadastroButton: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  cadastroText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
});
