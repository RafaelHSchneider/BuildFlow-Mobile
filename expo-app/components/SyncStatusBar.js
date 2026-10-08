import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSync } from '../src/hooks';
import AppIcon from './common/AppIcon';

export default function SyncStatusBar() {
  const { isOnline, isSyncing, pendingCount, syncNow } = useSync();

  if (isOnline && pendingCount === 0 && !isSyncing) {
    return null; // Interface limpa quando tudo estiver normal e sincronizado
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={syncNow}
      disabled={isSyncing || !isOnline}
      style={[
        styles.container,
        !isOnline ? styles.offlineBg : styles.syncingBg,
      ]}
    >
      <View style={styles.content}>
        {isSyncing ? (
          <>
            <ActivityIndicator size="small" color="#FFF" style={styles.icon} />
            <Text style={styles.text}>Sincronizando dados com o servidor...</Text>
          </>
        ) : !isOnline ? (
          <>
            <AppIcon name="offline" size={16} color="#FFF" style={styles.icon} />
            <Text style={styles.text}>
              Modo Offline {pendingCount > 0 ? `(${pendingCount} pendência(s))` : ''}
            </Text>
          </>
        ) : pendingCount > 0 ? (
          <>
            <AppIcon name="sync" size={16} color="#FFF" style={styles.icon} />
            <Text style={styles.text}>
              {pendingCount} alteraç{pendingCount > 1 ? 'ões' : 'ão'} pendente(s) • Toque para sincronizar
            </Text>
          </>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBg: {
    backgroundColor: '#E65100', // Laranja escuro / aviso
  },
  syncingBg: {
    backgroundColor: '#2C3E7F', // Azul corporativo
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
