import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function DashboardTitle() {
  return (
    <View style={styles.titleContainer}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.subtitle}>Panorama geral das obras e projetos</Text>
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
});
