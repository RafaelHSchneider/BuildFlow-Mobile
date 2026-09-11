import { useState, useMemo, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Alert, Text, ActivityIndicator } from 'react-native';
import { customers } from '../services/api';
import ClientesHeader from '../components/clientes/ClientesHeader';
import ClientesTitle from '../components/clientes/ClientesTitle';
import SearchClientes from '../components/clientes/SearchClientes';
import ClienteCard from '../components/clientes/ClienteCard';
import NovoClienteButton from '../components/clientes/NovoClienteButton';
import EditarClienteModal from '../components/clientes/EditarClienteModal';
import CadastroClienteModal from '../components/clientes/CadastroClienteModal';

export default function Clientes({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [clientesData, setClientesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editarModalVisible, setEditarModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);

  // Buscar clientes da API
  useEffect(() => {
    const fetchClientes = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await customers.getAll();
        setClientesData(response);
        console.log('Clientes carregados:', response);
      } catch (err) {
        console.error('Erro ao buscar clientes:', err.message);
        setError('Erro ao carregar clientes. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchClientes();
  }, []);

  // Filter clientes by search
  const clientesFiltrados = useMemo(() => {
    if (!searchText.trim()) {
      return clientesData;
    }

    const search = searchText.toLowerCase();
    return clientesData.filter(
      (cliente) =>
        cliente.name.toLowerCase().includes(search) ||
        cliente.email.toLowerCase().includes(search) ||
        cliente.cpf.toLowerCase().includes(search)
    );
  }, [clientesData, searchText]);

  const handleNovoCliente = () => {
    setCadastroModalVisible(true);
  };

  const handleEditCliente = (cliente) => {
    setClienteSelecionado(cliente);
    setEditarModalVisible(true);
  };

  const handleSaveEdicao = (formData) => {
    Alert.alert('Sucesso', `Cliente ${formData.name} atualizado com sucesso!`);
    console.log('Dados salvos (edição):', formData);
    setEditarModalVisible(false);
  };

  const handleSaveCadastro = (formData) => {
    Alert.alert('Sucesso', `Cliente ${formData.name} cadastrado com sucesso!`);
    console.log('Dados salvos (cadastro):', formData);
    setCadastroModalVisible(false);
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
        {clientesFiltrados.map((cliente) => (
          <ClienteCard
            key={cliente.id}
            cliente={cliente}
            onEdit={handleEditCliente}
          />
        ))}
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>
          Exibindo {clientesFiltrados.length} registros de clientes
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
  info: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#999',
  },
});
