import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { customerRepository } from '../../src/database/repositories';
import { useSync } from '../../src/hooks';
import AppIcon from '../../components/common/AppIcon';
import SearchClientes from '../../components/clientes/SearchClientes';

export default function EngineerClientes({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [clientesData, setClientesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { syncNow, isSyncing } = useSync();

  const carregarClientes = useCallback(async () => {
    try {
      const data = await customerRepository.getAll();
      setClientesData(data || []);
    } catch (err) {
      console.error('[EngineerClientes] Erro ao carregar do SQLite:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarClientes();
  }, [carregarClientes]);

  useEffect(() => {
    if (!isSyncing) {
      carregarClientes();
    }
  }, [isSyncing, carregarClientes]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarClientes();
    } finally {
      setRefreshing(false);
    }
  };

  const filteredClientes = useMemo(() => {
    if (!searchText.trim()) return clientesData;
    const search = searchText.toLowerCase();
    return clientesData.filter(
      (c) =>
        c.name?.toLowerCase().includes(search) ||
        c.email?.toLowerCase().includes(search) ||
        c.cpf?.includes(search)
    );
  }, [clientesData, searchText]);

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone.replace(/\D/g, '')}`).catch((err) =>
        console.warn('Erro ao abrir discador:', err)
      );
    }
  };

  const handleEmail = (email) => {
    if (email) {
      Linking.openURL(`mailto:${email}`).catch((err) =>
        console.warn('Erro ao abrir cliente de email:', err)
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando contatos de clientes...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#2C3E7F']}
          tintColor="#2C3E7F"
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
          <AppIcon name="menu" size={24} color="#2C3E7F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Clientes das Obras</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Título */}
      <View style={styles.titleContainer}>
        <View style={styles.titleContent}>
          <Text style={styles.title}>Contatos de Clientes</Text>
          <Text style={styles.subtitle}>
            Acesso rápido a contatos e endereços das obras
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{clientesData.length} cliente(s)</Text>
        </View>
      </View>

      <SearchClientes onSearch={setSearchText} />

      {/* Lista de Clientes com Ações Rápidas de Contato */}
      <View style={styles.listContainer}>
        {filteredClientes.length > 0 ? (
          filteredClientes.map((cliente) => (
            <View key={cliente.id || cliente._local_id} style={styles.clienteCard}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(cliente.name || 'C').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.headerInfo}>
                  <Text style={styles.clienteNome} numberOfLines={1}>
                    {cliente.name}
                  </Text>
                  {cliente.cpf ? (
                    <Text style={styles.clienteCpf}>CPF: {cliente.cpf}</Text>
                  ) : null}
                </View>
              </View>

              <View style={styles.cardBody}>
                {cliente.email ? (
                  <View style={styles.infoRow}>
                    <AppIcon name="mail" size={14} color="#64748B" />
                    <Text style={styles.infoText}>{cliente.email}</Text>
                  </View>
                ) : null}

                {cliente.phone ? (
                  <View style={styles.infoRow}>
                    <AppIcon name="phone" size={14} color="#64748B" />
                    <Text style={styles.infoText}>{cliente.phone}</Text>
                  </View>
                ) : null}

                {cliente.address ? (
                  <View style={styles.infoRow}>
                    <AppIcon name="location" size={14} color="#64748B" />
                    <Text style={styles.infoText} numberOfLines={2}>
                      {typeof cliente.address === 'object'
                        ? JSON.stringify(cliente.address)
                        : cliente.address}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Ações de Campo */}
              <View style={styles.cardActions}>
                {cliente.phone ? (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.callBtn]}
                    onPress={() => handleCall(cliente.phone)}
                  >
                    <AppIcon name="phone" size={16} color="#16A34A" />
                    <Text style={styles.callBtnText}>Ligar</Text>
                  </TouchableOpacity>
                ) : null}

                {cliente.email ? (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.emailBtn]}
                    onPress={() => handleEmail(cliente.email)}
                  >
                    <AppIcon name="mail" size={16} color="#2563EB" />
                    <Text style={styles.emailBtnText}>E-mail</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <AppIcon name="clientes" size={40} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Nenhum cliente encontrado</Text>
            <Text style={styles.emptySub}>
              Verifique o nome, e-mail ou CPF buscado.
            </Text>
          </View>
        )}
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  menuButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
  },
  titleContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2C3E7F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  countBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  clienteCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2C3E7F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
  },
  clienteNome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  clienteCpf: {
    fontSize: 12,
    color: '#64748B',
  },
  cardBody: {
    gap: 6,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#475569',
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  callBtn: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  callBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
  },
  emailBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  emailBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
