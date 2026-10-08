import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function CadastroButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.cadastroButton} onPress={onPress}>
      <AppIcon name="add" size={18} color="#FFF" />
      <Text style={styles.cadastroText}>Cadastrar Nova Obra</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cadastroButton: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  cadastroText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
  },
});
