import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View, Alert, Text, ActivityIndicator } from 'react-native';
import { useFetch } from '../src/hooks';
import { customers } from '../src/services/api';
import ClientesHeader from '../components/clientes/ClientesHeader';
import ClientesTitle from '../components/clientes/ClientesTitle';
import SearchClientes from '../components/clientes/SearchClientes';
import ClienteCard from '../components/clientes/ClienteCard';
import NovoClienteButton from '../components/clientes/NovoClienteButton';
import EditarClienteModal from '../components/clientes/EditarClienteModal';
import CadastroClienteModal from '../components/clientes/CadastroClienteModal';

export default function Clientes({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [editarModalVisible, setEditarModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);

  // Usar hook useFetch para carregar clientes
  const { data: rawData, loading, error, refetch } = useFetch(
    customers.getAll,
    [],
    true,
    []
  );

  const clientesData = useMemo(() => {
    if (Array.isArray(rawData)) return rawData;
    if (Array.isArray(rawData?.data)) return rawData.data;
    if (Array.isArray(rawData?.customers)) return rawData.customers;
    return [];
  }, [rawData]);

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

  const handleNovoCliente = () => {
    setCadastroModalVisible(true);
  };

  const handleEditCliente = (cliente) => {
    setClienteSelecionado(cliente);
    setEditarModalVisible(true);
  };

  const handleSaveEdicao = async (formData) => {
    try {
      await customers.update(clienteSelecionado.id, formData);
      refetch();
      setEditarModalVisible(false);
      Alert.alert('Sucesso', `Cliente ${formData.name} atualizado com sucesso!`);
    } catch (err) {
      Alert.alert('Erro', 'Falha ao atualizar cliente. Tente novamente.');
      console.error('Erro ao atualizar cliente:', err.message);
    }
  };

  const handleSaveCadastro = async (formData) => {
    try {
      await customers.create(formData);
      refetch();
      setCadastroModalVisible(false);
      Alert.alert('Sucesso', `Cliente ${formData.name} cadastrado com sucesso!`);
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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <ClientesHeader onMenuPress={onMenuPress} />
      <ClientesTitle />
      <SearchClientes onSearch={setSearchText} />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.clientesContainer}>
        {clientesFiltrados && clientesFiltrados.length > 0 ? (
          clientesFiltrados.map((cliente) => (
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

      <View style={styles.info}>
        <Text style={styles.infoText}>
          Exibindo {clientesFiltrados?.length || 0} registros de clientes
        </Text>
      </View>

      <NovoClienteButton onPress={handleNovoCliente} />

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
