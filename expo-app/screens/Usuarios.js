import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View, Alert, Text, ActivityIndicator } from 'react-native';
import { useFetch } from '../src/hooks';
import { users } from '../src/services/api';
import UsuariosHeader from '../components/usuarios/UsuariosHeader';
import UsuariosTitle from '../components/usuarios/UsuariosTitle';
import SearchUsuarios from '../components/usuarios/SearchUsuarios';
import UsuarioCard from '../components/usuarios/UsuarioCard';
import NovoUsuarioButton from '../components/usuarios/NovoUsuarioButton';
import EditarUsuarioModal from '../components/usuarios/EditarUsuarioModal';
import CadastroUsuarioModal from '../components/usuarios/CadastroUsuarioModal';

export default function Usuarios({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

  // Usar hook useFetch para carregar usuários
  const { data: rawData, loading, error, refetch } = useFetch(
    users.getAll,
    [],
    true,
    []
  );

  const usuariosData = useMemo(() => {
    if (Array.isArray(rawData)) return rawData;
    if (Array.isArray(rawData?.data)) return rawData.data;
    if (Array.isArray(rawData?.users)) return rawData.users;
    return [];
  }, [rawData]);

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

  const handleNovoUsuario = () => {
    setCadastroModalVisible(true);
  };

  const handleEditUsuario = (usuario) => {
    setUsuarioSelecionado(usuario);
    setEditModalVisible(true);
  };

  const handleSalvarEdicao = async (formData) => {
    try {
      await users.update(usuarioSelecionado.id, formData);
      refetch();
      setEditModalVisible(false);
      setUsuarioSelecionado(null);
      Alert.alert('Sucesso', 'Usuário atualizado com sucesso');
    } catch (err) {
      Alert.alert('Erro', 'Falha ao atualizar usuário. Tente novamente.');
      console.error('Erro ao atualizar usuário:', err.message);
    }
  };

  const handleCadastrarUsuario = async (formData) => {
    try {
      await users.create(formData);
      refetch();
      setCadastroModalVisible(false);
      Alert.alert('Sucesso', 'Usuário cadastrado com sucesso');
    } catch (err) {
      Alert.alert('Erro', 'Falha ao cadastrar usuário. Tente novamente.');
      console.error('Erro ao cadastrar usuário:', err.message);
    }
  };

  const handleDesativarUsuario = (usuario) => {
    Alert.alert(
      'Desativar',
      `Tem certeza que deseja desativar ${usuario.name}?`,
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desativar',
          onPress: async () => {
            try {
              await users.toggleActive(usuario.id);
              refetch();
              Alert.alert('Sucesso', `${usuario.name} foi desativado`);
            } catch (err) {
              Alert.alert('Erro', 'Falha ao desativar usuário. Tente novamente.');
              console.error('Erro ao desativar usuário:', err.message);
            }
          },
          style: 'destructive',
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
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <UsuariosHeader onMenuPress={onMenuPress} />
        <UsuariosTitle />
        <SearchUsuarios onSearch={setSearchText} />

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.usuariosContainer}>
          {usuariosFiltrados && usuariosFiltrados.length > 0 ? (
            usuariosFiltrados.map((usuario) => (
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

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Exibindo {usuariosFiltrados?.length || 0} registros de usuários
          </Text>
        </View>

        <NovoUsuarioButton onPress={handleNovoUsuario} />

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
