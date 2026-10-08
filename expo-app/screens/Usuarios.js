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
import { userRepository } from '../src/database/repositories';
import { useSync } from '../src/hooks';
import UsuariosHeader from '../components/usuarios/UsuariosHeader';
import UsuariosTitle from '../components/usuarios/UsuariosTitle';
import SearchUsuarios from '../components/usuarios/SearchUsuarios';
import UsuarioCard from '../components/usuarios/UsuarioCard';
import PaginationControl from '../components/common/PaginationControl';
import EditarUsuarioModal from '../components/usuarios/EditarUsuarioModal';
import CadastroUsuarioModal from '../components/usuarios/CadastroUsuarioModal';

const ITEMS_PER_PAGE = 10;

export default function Usuarios({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [usuariosData, setUsuariosData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

  const { syncNow, isSyncing } = useSync();

  // Carrega usuários do banco local SQLite
  const carregarUsuarios = useCallback(async () => {
    try {
      setError(null);
      const data = await userRepository.getAll();
      setUsuariosData(data || []);
    } catch (err) {
      console.error('[Usuarios] Erro ao carregar do SQLite:', err);
      setError('Erro ao carregar usuários do banco local');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial do SQLite
  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  // Recarrega do SQLite sempre que uma sincronização terminar
  useEffect(() => {
    if (!isSyncing) {
      carregarUsuarios();
    }
  }, [isSyncing, carregarUsuarios]);

  // Pull-to-refresh: sincroniza com o servidor e atualiza o SQLite
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarUsuarios();
    } finally {
      setRefreshing(false);
    }
  };

  // Filter usuários by search
  const usuariosFiltrados = useMemo(() => {
    if (!searchText.trim()) {
      return usuariosData;
    }

    const search = searchText.toLowerCase();
    return usuariosData.filter(
      (usuario) =>
        usuario.name?.toLowerCase().includes(search) ||
        usuario.email?.toLowerCase().includes(search)
    );
  }, [usuariosData, searchText]);

  // Reset page on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  const totalPages = Math.ceil(usuariosFiltrados.length / ITEMS_PER_PAGE) || 1;

  const usuariosPaginados = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return usuariosFiltrados.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [usuariosFiltrados, currentPage]);

  const handleNovoUsuario = () => {
    setCadastroModalVisible(true);
  };

  const handleEditUsuario = (usuario) => {
    setUsuarioSelecionado(usuario);
    setEditModalVisible(true);
  };

  const handleSalvarEdicao = async (formData) => {
    try {
      await userRepository.update(usuarioSelecionado.id, formData);
      await carregarUsuarios();
      setEditModalVisible(false);
      setUsuarioSelecionado(null);
      Alert.alert('Sucesso', 'Usuário atualizado com sucesso');
      syncNow(); // Dispara sync em background
    } catch (err) {
      Alert.alert('Erro', 'Falha ao atualizar usuário. Tente novamente.');
      console.error('Erro ao atualizar usuário:', err.message);
    }
  };

  const handleCadastrarUsuario = async (formData) => {
    try {
      await userRepository.create(formData);
      await carregarUsuarios();
      setCadastroModalVisible(false);
      Alert.alert('Sucesso', 'Usuário cadastrado com sucesso');
      syncNow(); // Dispara sync em background
    } catch (err) {
      Alert.alert('Erro', 'Falha ao cadastrar usuário. Tente novamente.');
      console.error('Erro ao cadastrar usuário:', err.message);
    }
  };

  const handleDesativarUsuario = (usuario) => {
    Alert.alert(
      'Desativar',
      `Tem certeza que deseja alternar o status de ${usuario.name}?`,
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await userRepository.toggleActive(usuario.id);
              await carregarUsuarios();
              Alert.alert('Sucesso', `Status de ${usuario.name} alterado`);
              syncNow(); // Dispara sync em background
            } catch (err) {
              Alert.alert('Erro', 'Falha ao alterar status. Tente novamente.');
              console.error('Erro ao alterar status:', err.message);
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
        <Text style={styles.loadingText}>Carregando usuários...</Text>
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
        <UsuariosHeader onMenuPress={onMenuPress} />
        <UsuariosTitle onNovoUsuarioPress={handleNovoUsuario} />
        <SearchUsuarios onSearch={setSearchText} />

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.usuariosContainer}>
          {usuariosPaginados && usuariosPaginados.length > 0 ? (
            usuariosPaginados.map((usuario) => (
              <UsuarioCard
                key={usuario.id}
                usuario={usuario}
                onEdit={handleEditUsuario}
                onDesativar={handleDesativarUsuario}
              />
            ))
          ) : (
            !loading && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nenhum usuário encontrado</Text>
              </View>
            )
          )}
        </View>

        <PaginationControl
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={usuariosFiltrados.length}
          onPageChange={setCurrentPage}
        />

        <View style={{ height: 20 }} />
      </ScrollView>

      <EditarUsuarioModal
        visible={editModalVisible}
        usuario={usuarioSelecionado}
        onClose={() => {
          setEditModalVisible(false);
          setUsuarioSelecionado(null);
        }}
        onSave={handleSalvarEdicao}
      />

      <CadastroUsuarioModal
        visible={cadastroModalVisible}
        onClose={() => setCadastroModalVisible(false)}
        onSave={handleCadastrarUsuario}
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
  usuariosContainer: {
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
