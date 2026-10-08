import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function DashboardHeader({ onMenuPress }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <AppIcon name="menu" size={26} color="#2C3E7F" />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>A</Text>
        </View>
        <Text style={styles.logoName}>BuildFlow</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  menuButton: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 24,
    color: '#2C3E7F',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
  },
  logoBadge: {
    backgroundColor: '#2C3E7F',
    borderRadius: 6,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  logoName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
  },
});
