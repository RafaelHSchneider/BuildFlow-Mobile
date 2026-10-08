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
import { customerRepository } from '../src/database/repositories';
import { useSync } from '../src/hooks';
import ClientesHeader from '../components/clientes/ClientesHeader';
import ClientesTitle from '../components/clientes/ClientesTitle';
import SearchClientes from '../components/clientes/SearchClientes';
import ClienteCard from '../components/clientes/ClienteCard';
import PaginationControl from '../components/common/PaginationControl';
import EditarClienteModal from '../components/clientes/EditarClienteModal';
import CadastroClienteModal from '../components/clientes/CadastroClienteModal';

const ITEMS_PER_PAGE = 10;

export default function Clientes({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [clientesData, setClientesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [editarModalVisible, setEditarModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);

  const { syncNow, isSyncing } = useSync();

  // Carrega clientes do SQLite local
  const carregarClientes = useCallback(async () => {
    try {
      setError(null);
      const data = await customerRepository.getAll();
      setClientesData(data || []);
    } catch (err) {
      console.error('[Clientes] Erro ao carregar do SQLite:', err);
      setError('Erro ao carregar clientes do banco local');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial do SQLite
  useEffect(() => {
    carregarClientes();
  }, [carregarClientes]);

  // Recarrega sempre que o sync terminar
  useEffect(() => {
    if (!isSyncing) {
      carregarClientes();
    }
  }, [isSyncing, carregarClientes]);

  // Pull-to-refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarClientes();
    } finally {
      setRefreshing(false);
    }
  };

  // Filter clientes by search
  const clientesFiltrados = useMemo(() => {
    if (!searchText.trim()) {
      return clientesData;
    }

    const search = searchText.toLowerCase();
    return clientesData.filter(
      (cliente) =>
        cliente.name?.toLowerCase().includes(search) ||
        cliente.email?.toLowerCase().includes(search) ||
        cliente.cpf?.toLowerCase().includes(search)
    );
  }, [clientesData, searchText]);

  // Reset page on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  const totalPages = Math.ceil(clientesFiltrados.length / ITEMS_PER_PAGE) || 1;

  const clientesPaginados = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return clientesFiltrados.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [clientesFiltrados, currentPage]);

  const handleNovoCliente = () => {
    setCadastroModalVisible(true);
  };

  const handleEditCliente = (cliente) => {
    setClienteSelecionado(cliente);
    setEditarModalVisible(true);
  };

  const handleSaveEdicao = async (formData) => {
    try {
      await customerRepository.update(clienteSelecionado.id, formData);
      await carregarClientes();
      setEditarModalVisible(false);
      Alert.alert('Sucesso', `Cliente ${formData.name} atualizado com sucesso!`);
      syncNow(); // Sincroniza em background
    } catch (err) {
      Alert.alert('Erro', 'Falha ao atualizar cliente. Tente novamente.');
      console.error('Erro ao atualizar cliente:', err.message);
    }
  };

  const handleSaveCadastro = async (formData) => {
    try {
      await customerRepository.create(formData);
      await carregarClientes();
      setCadastroModalVisible(false);
      Alert.alert('Sucesso', `Cliente ${formData.name} cadastrado com sucesso!`);
      syncNow(); // Sincroniza em background
    } catch (err) {
      Alert.alert('Erro', 'Falha ao cadastrar cliente. Tente novamente.');
      console.error('Erro ao cadastrar cliente:', err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando clientes...</Text>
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
      <ClientesHeader onMenuPress={onMenuPress} />
      <ClientesTitle onNovoClientePress={handleNovoCliente} />
      <SearchClientes onSearch={setSearchText} />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.clientesContainer}>
        {clientesPaginados && clientesPaginados.length > 0 ? (
          clientesPaginados.map((cliente) => (
            <ClienteCard
              key={cliente.id}
              cliente={cliente}
              onEdit={handleEditCliente}
            />
          ))
        ) : (
          !loading && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum cliente encontrado</Text>
            </View>
          )
        )}
      </View>

      <PaginationControl
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={clientesFiltrados.length}
        onPageChange={setCurrentPage}
      />

      <EditarClienteModal
        visible={editarModalVisible}
        cliente={clienteSelecionado}
        onClose={() => setEditarModalVisible(false)}
        onSave={handleSaveEdicao}
      />

      <CadastroClienteModal
        visible={cadastroModalVisible}
        onClose={() => setCadastroModalVisible(false)}
        onSave={handleSaveCadastro}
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
  clientesContainer: {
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
