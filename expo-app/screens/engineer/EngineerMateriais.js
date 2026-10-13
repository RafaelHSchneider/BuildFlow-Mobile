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
import { materialRepository } from '../../src/database/repositories';
import { useSync } from '../../src/hooks';
import AppIcon from '../../components/common/AppIcon';
import SearchMateriais from '../../components/materiais/SearchMateriais';

const getUnitInfo = (unit) => {
  switch (unit) {
    case 'M2':
      return { label: 'M²', name: 'Metro Quadrado (m²)', color: '#0284C7' };
    case 'WEIGHT':
      return { label: 'KG', name: 'Quilograma (kg)', color: '#D97706' };
    case 'UNIT':
    default:
      return { label: 'UN', name: 'Unidade', color: '#2C3E7F' };
  }
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export default function EngineerMateriais({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [materiaisData, setMateriaisData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { syncNow, isSyncing } = useSync();

  const carregarMateriais = useCallback(async () => {
    try {
      const data = await materialRepository.getAll();
      setMateriaisData(data || []);
    } catch (err) {
      console.error('[EngineerMateriais] Erro ao carregar do SQLite:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarMateriais();
  }, [carregarMateriais]);

  useEffect(() => {
    if (!isSyncing) {
      carregarMateriais();
    }
  }, [isSyncing, carregarMateriais]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarMateriais();
    } finally {
      setRefreshing(false);
    }
  };

  const filteredMateriais = useMemo(() => {
    let result = materiaisData;

    if (selectedUnit !== 'ALL') {
      result = result.filter((m) => m.unit === selectedUnit);
    }

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      result = result.filter(
        (m) =>
          m.name?.toLowerCase().includes(search) ||
          m.description?.toLowerCase().includes(search)
      );
    }

    return result;
  }, [materiaisData, selectedUnit, searchText]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando catálogo de insumos...</Text>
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
        <Text style={styles.headerTitle}>Catálogo de Insumos</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Título & Badge de Modo Consulta */}
      <View style={styles.titleContainer}>
        <View style={styles.titleContent}>
          <Text style={styles.title}>Tabela de Insumos</Text>
          <Text style={styles.subtitle}>
            Valores unitários de referência para apropriação em obra
          </Text>
        </View>
        <View style={styles.badgeConsulta}>
          <Text style={styles.badgeConsultaText}>Modo Consulta</Text>
        </View>
      </View>

      {/* Banner de Orientação de Governança */}
      <View style={styles.infoBanner}>
        <AppIcon name="alert" size={18} color="#0369A1" />
        <Text style={styles.infoBannerText}>
          Tabela padronizada pela administração para orçamentação e diário de obras. Para solicitar novo item ou revisão de preço, contate a diretoria.
        </Text>
      </View>

      <SearchMateriais onSearch={setSearchText} />

      {/* Filtros de Unidade */}
      <View style={styles.filterRow}>
        {[
          { key: 'ALL', label: 'Todos' },
          { key: 'M2', label: 'M² (Metro²)' },
          { key: 'WEIGHT', label: 'KG (Peso)' },
          { key: 'UNIT', label: 'UN (Unidade)' },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.filterPill,
              selectedUnit === item.key && styles.filterPillActive,
            ]}
            onPress={() => setSelectedUnit(item.key)}
          >
            <Text
              style={[
                styles.filterPillText,
                selectedUnit === item.key && styles.filterPillTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista de Materiais em Modo Somente Leitura */}
      <View style={styles.listContainer}>
        {filteredMateriais.length > 0 ? (
          filteredMateriais.map((mat) => {
            const unitInfo = getUnitInfo(mat.unit);
            return (
              <View key={mat.id || mat._local_id} style={styles.materialCard}>
                <View style={[styles.avatar, { backgroundColor: unitInfo.color }]}>
                  <Text style={styles.avatarText}>{unitInfo.label}</Text>
                </View>

                <View style={styles.infoCol}>
                  <Text style={styles.nomeText} numberOfLines={1}>
                    {mat.name}
                  </Text>
                  <Text style={styles.descText} numberOfLines={2}>
                    {mat.description || unitInfo.name}
                  </Text>

                  <View style={styles.badgesRow}>
                    <View style={styles.badgeEstoque}>
                      <Text style={styles.badgeEstoqueText}>
                        Estoque: {mat.current_quantity || 0} {unitInfo.label}
                      </Text>
                    </View>
                    <Text style={styles.precoText}>
                      {formatCurrency(mat.unit_price)} / {unitInfo.label}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <AppIcon name="cube" size={40} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Nenhum insumo encontrado</Text>
            <Text style={styles.emptySub}>
              Verifique o termo de pesquisa ou o filtro de unidade.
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
  badgeConsulta: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  badgeConsultaText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 18,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  filterPillTextActive: {
    color: '#FFF',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  materialCard: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  infoCol: {
    flex: 1,
  },
  nomeText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  descText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeEstoque: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeEstoqueText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  precoText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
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
