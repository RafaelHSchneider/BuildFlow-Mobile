import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { projectRepository } from '../../src/database/repositories';
import { useAuth, useSync } from '../../src/hooks';
import AppIcon from '../../components/common/AppIcon';
import SearchBar from '../../components/projetos/SearchBar';
import FilterTabs from '../../components/projetos/FilterTabs';
import ProjetoCard from '../../components/projetos/ProjetoCard';

export default function EngineerObras({ onMenuPress, onProjetoPress }) {
  const { user } = useAuth();
  const { syncNow, isSyncing } = useSync();

  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState('todos');
  const [projetosData, setProjetosData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Carrega apenas as obras atribuídas ao engenheiro logado
  const carregarObras = useCallback(async () => {
    try {
      const data = await projectRepository.getAll(user?.id);
      setProjetosData(data || []);
    } catch (err) {
      console.error('[EngineerObras] Erro ao carregar do SQLite:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    carregarObras();
  }, [carregarObras]);

  useEffect(() => {
    if (!isSyncing) {
      carregarObras();
    }
  }, [isSyncing, carregarObras]);

  // Pull-to-refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarObras();
    } finally {
      setRefreshing(false);
    }
  };

  // Filtragem local
  const filteredProjetos = useMemo(() => {
    let filtered = projetosData;

    if (activeFilter !== 'todos') {
      const statusMap = {
        em_andamento: ['IN_PROGRESS', 'em_andamento'],
        pendente: ['PENDING', 'pendente'],
        concluido: ['COMPLETED', 'concluido'],
      };
      const allowed = statusMap[activeFilter] || [activeFilter];
      filtered = filtered.filter((p) => allowed.includes(p.status));
    }

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter((p) => {
        const nome = (p.nome || p.name || '').toLowerCase();
        const cliente = (p.construtora || p.customer?.name || '').toLowerCase();
        return nome.includes(search) || cliente.includes(search);
      });
    }

    return filtered;
  }, [projetosData, activeFilter, searchText]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando suas obras...</Text>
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
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
          <AppIcon name="menu" size={24} color="#2C3E7F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Minhas Obras</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Título & Badge de Atribuição */}
      <View style={styles.titleContainer}>
        <View style={styles.titleContent}>
          <Text style={styles.title}>Obras Atribuídas</Text>
          <Text style={styles.subtitle}>
            Responsabilidade técnica de {user?.name || 'Engenheiro'}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{projetosData.length} obra(s)</Text>
        </View>
      </View>

      {/* Banner Informativo sobre Regra de Atribuição */}
      <View style={styles.infoBanner}>
        <AppIcon name="alert" size={18} color="#2563EB" />
        <Text style={styles.infoBannerText}>
          As obras são vinculadas ao seu CREA pela diretoria. Toque em uma obra para acessar o diário de campo, atualizar etapas e apontar despesas.
        </Text>
      </View>

      <SearchBar onSearch={setSearchText} />
      <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Lista de Obras */}
      <View style={styles.projetosContainer}>
        {filteredProjetos && filteredProjetos.length > 0 ? (
          filteredProjetos.map((projeto) => (
            <ProjetoCard
              key={projeto.id}
              projeto={projeto}
              onPress={() => onProjetoPress(projeto)}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <AppIcon name="obras" size={40} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Nenhuma obra encontrada</Text>
            <Text style={styles.emptySub}>
              {searchText
                ? 'Nenhum resultado corresponde à sua busca.'
                : 'Você não possui obras atribuídas com esse status.'}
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
  headerContainer: {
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
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 18,
  },
  projetosContainer: {
    paddingVertical: 8,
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
