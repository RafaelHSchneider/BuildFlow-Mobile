import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function StatusDistribution({ distribuicao }) {
  return (
    <View style={styles.distribuicaoCard}>
      <Text style={styles.sectionTitle}>DISTRIBUIÇÃO POR STATUS</Text>
      <Text style={styles.distribuicaoTotal}>100% mapeadas</Text>

      {/* Progress Bar */}
      <View style={styles.statusProgressBar}>
        <View
          style={[
            styles.statusSegment,
            {
              width: `${distribuicao.andamento}%`,
              backgroundColor: '#2C3E7F',
            },
          ]}
        />
        <View
          style={[
            styles.statusSegment,
            {
              width: `${distribuicao.pendencia}%`,
              backgroundColor: '#FFA500',
            },
          ]}
        />
        <View
          style={[
            styles.statusSegment,
            {
              width: `${distribuicao.concluido}%`,
              backgroundColor: '#4CAF50',
            },
          ]}
        />
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#2C3E7F' }]} />
          <Text style={styles.legendText}>
            Andamento ({distribuicao.andamento}%)
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FFA500' }]} />
          <Text style={styles.legendText}>
            Pendência ({distribuicao.pendencia}%)
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>
            Concluído ({distribuicao.concluido}%)
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  distribuicaoCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  distribuicaoTotal: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  statusProgressBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  statusSegment: {
    height: '100%',
  },
  legend: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
});
