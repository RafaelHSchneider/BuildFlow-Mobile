import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { projectRepository } from '../src/database/repositories';
import { useSync } from '../src/hooks';
import ProjetosHeader from '../components/projetos/ProjetosHeader';
import ProjetosTitle from '../components/projetos/ProjetosTitle';
import SearchBar from '../components/projetos/SearchBar';
import FilterTabs from '../components/projetos/FilterTabs';
import ProjetoCard from '../components/projetos/ProjetoCard';
import CadastroProjetoModal from '../components/projetos/CadastroProjetoModal';

export default function Projetos({ onMenuPress, onProjetoPress }) {
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState('todos');
  const [projetosData, setProjetosData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { syncNow, isSyncing } = useSync();

  // Carrega projetos do SQLite local
  const carregarProjetos = useCallback(async () => {
    try {
      const data = await projectRepository.getAll();
      setProjetosData(data || []);
    } catch (err) {
      console.error('[Projetos] Erro ao carregar do SQLite:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarProjetos();
  }, [carregarProjetos]);

  useEffect(() => {
    if (!isSyncing) {
      carregarProjetos();
    }
  }, [isSyncing, carregarProjetos]);

  // Pull-to-refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarProjetos();
    } finally {
      setRefreshing(false);
    }
  };

  // Filter and search projetos
  const filteredProjetos = useMemo(() => {
    let filtered = projetosData;

    // Apply status filter
    if (activeFilter !== 'todos') {
      const statusMap = {
        em_andamento: ['IN_PROGRESS', 'em_andamento'],
        pendente: ['PENDING', 'pendente'],
        concluido: ['COMPLETED', 'concluido'],
      };
      const allowed = statusMap[activeFilter] || [activeFilter];
      filtered = filtered.filter((p) => allowed.includes(p.status));
    }

    // Apply search filter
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

  const [modalNovoProjetoVisible, setModalNovoProjetoVisible] = useState(false);

  const handleNovoProjetoPress = () => {
    setModalNovoProjetoVisible(true);
  };

  const handleSaveNovoProjeto = async (formData) => {
    try {
      await projectRepository.create(formData);
      await carregarProjetos();
      setModalNovoProjetoVisible(false);
      Alert.alert('Sucesso', `Obra "${formData.name}" cadastrada com sucesso!`);
      syncNow(); // Sincroniza em background
    } catch (err) {
      console.error('[Projetos] Erro ao cadastrar projeto:', err);
      Alert.alert('Erro', 'Falha ao cadastrar projeto: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleProjetoPress = (projeto) => {
    onProjetoPress(projeto);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando obras...</Text>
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
      <ProjetosHeader onMenuPress={onMenuPress} />
      <ProjetosTitle onNovoProjetoPress={handleNovoProjetoPress} />
      <SearchBar onSearch={setSearchText} />
      <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      <View style={styles.projetosContainer}>
        {filteredProjetos && filteredProjetos.length > 0 ? (
          filteredProjetos.map((projeto) => (
            <ProjetoCard
              key={projeto.id}
              projeto={projeto}
              onPress={() => handleProjetoPress(projeto)}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhuma obra encontrada</Text>
          </View>
        )}
      </View>

      <CadastroProjetoModal
        visible={modalNovoProjetoVisible}
        onClose={() => setModalNovoProjetoVisible(false)}
        onSave={handleSaveNovoProjeto}
      />

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  projetosContainer: {
    paddingVertical: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
  },
});
