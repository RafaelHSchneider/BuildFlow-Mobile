import { useState, useMemo, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Alert, Text, ActivityIndicator } from 'react-native';
import { users } from '../services/api';
import UsuariosHeader from '../components/usuarios/UsuariosHeader';
import UsuariosTitle from '../components/usuarios/UsuariosTitle';
import SearchUsuarios from '../components/usuarios/SearchUsuarios';
import UsuarioCard from '../components/usuarios/UsuarioCard';
import NovoUsuarioButton from '../components/usuarios/NovoUsuarioButton';
import EditarUsuarioModal from '../components/usuarios/EditarUsuarioModal';
import CadastroUsuarioModal from '../components/usuarios/CadastroUsuarioModal';

export default function Usuarios({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [usuariosData, setUsuariosData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [cadastroModalVisible, setCadastroModalVisible] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

  // Buscar usuários da API
  useEffect(() => {
    const fetchUsuarios = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await users.getAll();
        setUsuariosData(response);
      } catch (err) {
        console.error('Erro ao buscar usuários:', err.message);
        setError('Erro ao carregar usuários. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsuarios();
  }, []);

  // Filter usuários by search
  const usuariosFiltrados = useMemo(() => {
    if (!searchText.trim()) {
      return usuariosData;
    }

    const search = searchText.toLowerCase();
    return usuariosData.filter(
      (usuario) =>
        usuario.name.toLowerCase().includes(search) ||
        usuario.email.toLowerCase().includes(search)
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
      // Call API to update user
      await users.update(usuarioSelecionado.id, formData);

      // Update local state
      setUsuariosData((prev) =>
        prev.map((u) =>
          u.id === usuarioSelecionado.id
            ? { ...u, ...formData }
            : u
        )
      );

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
      // Call API to create user
      const novoUsuario = await users.create(formData);

      // Add new user to local state
      setUsuariosData((prev) => [...prev, novoUsuario]);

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
              // Call API to toggle active status
              await users.toggleActive(usuario.id);

              // Update local state
              setUsuariosData((prev) =>
                prev.map((u) =>
                  u.id === usuario.id ? { ...u, is_active: false } : u
                )
              );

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
          {usuariosFiltrados.map((usuario) => (
            <UsuarioCard
              key={usuario.id}
              usuario={usuario}
              onEdit={handleEditUsuario}
              onDesativar={handleDesativarUsuario}
            />
          ))}
        </View>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Exibindo {usuariosFiltrados.length} registros de usuários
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
  info: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#999',
  },
});
