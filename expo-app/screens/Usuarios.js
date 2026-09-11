import { useState, useMemo, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Alert, Text, ActivityIndicator } from 'react-native';
import UsuariosHeader from '../components/usuarios/UsuariosHeader';
import UsuariosTitle from '../components/usuarios/UsuariosTitle';
import SearchUsuarios from '../components/usuarios/SearchUsuarios';
import UsuarioCard from '../components/usuarios/UsuarioCard';
import NovoUsuarioButton from '../components/usuarios/NovoUsuarioButton';

// Dados mock para usuários
const USUARIOS_MOCK = [
  {
    id: 1,
    name: 'Camila Rocha',
    email: 'camila.rocha@construtora.com.br',
    type: 'Admin',
    status: 'ativo',
  },
  {
    id: 2,
    name: 'Lucas Mendes',
    email: 'lucas.mendes@inovaimoveis.com.br',
    type: 'Engenheiro',
    status: 'ativo',
  },
  {
    id: 3,
    name: 'Rafael Duarte',
    email: 'rafael.duarte@logtech.com.br',
    type: 'Engenheiro',
    status: 'ativo',
  },
  {
    id: 4,
    name: 'Mariana Fonseca',
    email: 'mariana.fonseca@engeurb.com.br',
    type: 'Engenheiro',
    status: 'inativo',
  },
  {
    id: 5,
    name: 'Carlos Eduardo',
    email: 'carlos.eduardo@buildflow.eng.br',
    type: 'Admin',
    status: 'ativo',
  },
];

export default function Usuarios({ onMenuPress }) {
  const [searchText, setSearchText] = useState('');
  const [usuariosData, setUsuariosData] = useState(USUARIOS_MOCK);
  const [loading, setLoading] = useState(false);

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
    console.log('Novo usuário pressionado');
  };

  const handleEditUsuario = (usuario) => {
    Alert.alert('Editar', `Editar usuário: ${usuario.name}`);
    console.log('Editar usuário:', usuario.name);
  };

  const handleDesativarUsuario = (usuario) => {
    Alert.alert(
      'Desativar',
      `Tem certeza que deseja desativar ${usuario.name}?`,
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desativar',
          onPress: () => {
            setUsuariosData((prev) =>
              prev.map((u) =>
                u.id === usuario.id ? { ...u, status: 'inativo' } : u
              )
            );
            Alert.alert('Sucesso', `${usuario.name} foi desativado`);
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <UsuariosHeader onMenuPress={onMenuPress} />
      <UsuariosTitle />
      <SearchUsuarios onSearch={setSearchText} />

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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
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
