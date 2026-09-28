import React, { createContext, useState, useEffect, useCallback } from 'react';
import { networkStatus, syncEngine } from '../sync';
import { syncQueueRepository } from '../database/repositories';
import { initDatabase } from '../database';

export const SyncContext = createContext({
  isOnline: true,
  isSyncing: false,
  pendingCount: 0,
  lastSync: null,
  syncNow: async () => {},
});

export const SyncProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(networkStatus.getIsOnline());
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSync, setLastSync] = useState(null);

  // Inicializa o banco de dados na montagem do app
  useEffect(() => {
    async function setup() {
      try {
        await initDatabase();
        const pending = await syncQueueRepository.getPendingCount();
        setPendingCount(pending);
      } catch (err) {
        console.error('[SyncProvider] Erro ao inicializar SQLite:', err);
      }
    }
    setup();
  }, []);

  // Monitora conectividade de rede
  useEffect(() => {
    const unsubscribeNet = networkStatus.subscribe((online) => {
      setIsOnline(online);
    });

    // Monitora eventos do motor de sincronização
    const unsubscribeSync = syncEngine.subscribe((event) => {
      if (event.status === 'syncing') {
        setIsSyncing(true);
      } else {
        setIsSyncing(false);
        if (event.lastSync) setLastSync(event.lastSync);
        if (typeof event.pendingCount === 'number') {
          setPendingCount(event.pendingCount);
        }
      }
    });

    return () => {
      unsubscribeNet();
      unsubscribeSync();
    };
  }, []);

  const syncNow = useCallback(async () => {
    return await syncEngine.syncAll();
  }, []);

  const value = {
    isOnline,
    isSyncing,
    pendingCount,
    lastSync,
    syncNow,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};
