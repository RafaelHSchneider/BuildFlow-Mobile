import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Alert,
  Text,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { materialRepository } from '../src/database/repositories';
import { useSync } from '../src/hooks';
import MateriaisHeader from '../components/materiais/MateriaisHeader';
import MateriaisTitle from '../components/materiais/MateriaisTitle';
import SearchMateriais from '../components/materiais/SearchMateriais';
import MaterialCard from '../components/materiais/MaterialCard';
import PaginationControl from '../components/common/PaginationControl';
import CadastroMaterialModal from '../components/materiais/CadastroMaterialModal';
import EditarMaterialModal from '../components/materiais/EditarMaterialModal';

const ITEMS_PER_PAGE = 10;

export default function Materiais({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [materiaisData, setMateriaisData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [materialSelecionado, setMaterialSelecionado] = useState(null);

  const { syncNow, isSyncing } = useSync();

  // Carrega materiais do banco local SQLite
  const carregarMateriais = useCallback(async () => {
    try {
      setError(null);
      const data = await materialRepository.getAll();
      setMateriaisData(data || []);
    } catch (err) {
      console.error('[Materiais] Erro ao carregar materiais do SQLite:', err);
      setError('Erro ao carregar materiais do banco local');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial
  useEffect(() => {
    carregarMateriais();
  }, [carregarMateriais]);

  // Recarrega sempre que uma sincronização terminar
  useEffect(() => {
    if (!isSyncing) {
      carregarMateriais();
    }
  }, [isSyncing, carregarMateriais]);

  // Pull-to-refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarMateriais();
    } finally {
      setRefreshing(false);
    }
  };

  // Filtro de materiais por busca
  const materiaisFiltrados = useMemo(() => {
    if (!searchText.trim()) {
      return materiaisData;
    }

    const search = searchText.toLowerCase();
    return materiaisData.filter((mat) => {
      const nome = (mat.name || '').toLowerCase();
      const desc = (mat.description || '').toLowerCase();
      const unit = (mat.unit || '').toLowerCase();
      return nome.includes(search) || desc.includes(search) || unit.includes(search);
    });
  }, [materiaisData, searchText]);

  // Reset page on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  const totalPages = Math.ceil(materiaisFiltrados.length / ITEMS_PER_PAGE) || 1;

  const materiaisPaginados = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return materiaisFiltrados.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [materiaisFiltrados, currentPage]);

  const handleNovoMaterial = () => {
    setCadastroModalVisible(true);
  };

  const handleEditMaterial = (material) => {
    setMaterialSelecionado(material);
    setEditModalVisible(true);
  };

  const handleSalvarCadastro = async (formData) => {
    try {
      await materialRepository.create(formData);
      await carregarMateriais();
      setCadastroModalVisible(false);
      Alert.alert('Sucesso', `Material "${formData.name}" cadastrado com sucesso!`);
      syncNow(); // Dispara sincronização em background
    } catch (err) {
      console.error('[Materiais] Erro ao cadastrar material:', err);
      Alert.alert('Erro', 'Falha ao cadastrar material: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleSalvarEdicao = async (formData) => {
    try {
      await materialRepository.update(materialSelecionado.id, formData);
      await carregarMateriais();
      setEditModalVisible(false);
      setMaterialSelecionado(null);
      Alert.alert('Sucesso', 'Material atualizado com sucesso!');
      syncNow(); // Dispara sincronização em background
    } catch (err) {
      console.error('[Materiais] Erro ao atualizar material:', err);
      Alert.alert('Erro', 'Falha ao atualizar material: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleDeletarMaterial = (material) => {
    Alert.alert(
      'Excluir Material',
      `Tem certeza que deseja remover o material "${material.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await materialRepository.delete(material.id);
              await carregarMateriais();
              Alert.alert('Sucesso', 'Material removido com sucesso!');
              syncNow(); // Dispara sincronização em background
            } catch (err) {
              console.error('[Materiais] Erro ao excluir material:', err);
              Alert.alert('Erro', 'Falha ao remover material: ' + err.message);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando materiais...</Text>
      </View>
    );
  }

  return (
    <>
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
        <MateriaisHeader onMenuPress={onMenuPress} />
        <MateriaisTitle onNovoMaterialPress={handleNovoMaterial} />
        <SearchMateriais onSearch={setSearchText} />

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.materiaisContainer}>
          {materiaisPaginados && materiaisPaginados.length > 0 ? (
            materiaisPaginados.map((mat) => (
              <MaterialCard
                key={mat.id || mat._local_id}
                material={mat}
                onEdit={handleEditMaterial}
                onDelete={handleDeletarMaterial}
              />
            ))
          ) : (
            !loading && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nenhum material cadastrado</Text>
              </View>
            )
          )}
        </View>

        <PaginationControl
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={materiaisFiltrados.length}
          onPageChange={setCurrentPage}
        />

        <View style={{ height: 20 }} />
      </ScrollView>

      <CadastroMaterialModal
        visible={cadastroModalVisible}
        onClose={() => setCadastroModalVisible(false)}
        onSave={handleSalvarCadastro}
      />

      <EditarMaterialModal
        visible={editModalVisible}
        material={materialSelecionado}
        onClose={() => {
          setEditModalVisible(false);
          setMaterialSelecionado(null);
        }}
        onSave={handleSalvarEdicao}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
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
  errorContainer: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#C62828',
  },
  errorText: {
    fontSize: 12,
    color: '#C62828',
    fontWeight: '600',
  },
  materiaisContainer: {
    paddingVertical: 8,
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
  info: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#999',
  },
});
