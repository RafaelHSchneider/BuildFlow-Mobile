import { View, Text, StyleSheet } from 'react-native';

export default function UsuariosTitle() {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Usuários</Text>
        <Text style={styles.subtitle}>Gerenciar usuários do sistema</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#999',
  },
});
