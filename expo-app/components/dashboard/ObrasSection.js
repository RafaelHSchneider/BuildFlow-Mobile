import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import ObraCard from './ObraCard';

export default function ObrasSection({ obrasDestaque }) {
  return (
    <View style={styles.obrasSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>OBRAS EM DESTAQUE</Text>
        <TouchableOpacity>
          <Text style={styles.verTodas}>Ver todas ></Text>
        </TouchableOpacity>
      </View>

      {obrasDestaque.map((obra) => (
        <ObraCard key={obra.id} obra={obra} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  obrasSection: {
    marginHorizontal: 16,
    marginVertical: 12,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
    letterSpacing: 0.5,
  },
  verTodas: {
    fontSize: 12,
    color: '#2C3E7F',
    fontWeight: '600',
  },
});
