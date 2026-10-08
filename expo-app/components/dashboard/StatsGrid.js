import React from 'react';
import { StyleSheet, View } from 'react-native';
import StatCard from './StatCard';

export default function StatsGrid({ stats }) {
  return (
    <View style={styles.statsGrid}>
      <View style={styles.statsRow}>
        <View style={styles.statCardWrapper}>
          <StatCard
            label="Total de Obras"
            value={stats.totalObras}
            icon="business"
            color="#2C3E7F"
          />
        </View>
        <View style={styles.statCardWrapper}>
          <StatCard
            label="Em Andamento"
            value={stats.emAndamento}
            icon="construct"
            color="#1976D2"
          />
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCardWrapper}>
          <StatCard
            label="Pendentes"
            value={stats.pendentes}
            icon="time"
            color="#FFA500"
          />
        </View>
        <View style={styles.statCardWrapper}>
          <StatCard
            label="Concluídas"
            value={stats.concluidas}
            icon="checkmark-circle"
            color="#4CAF50"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    padding: 16,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCardWrapper: {
    flex: 1,
  },
});
