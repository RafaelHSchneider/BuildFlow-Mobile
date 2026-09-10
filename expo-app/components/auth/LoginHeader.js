import { View, Text, StyleSheet } from 'react-native';

export default function LoginHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoIcon}>🏢</Text>
      </View>
      <Text style={styles.title}>BuildFlow</Text>
      <Text style={styles.subtitle}>GESTÃO INTELIGENTE DE OBRAS</Text>
      
      <View style={styles.textContainer}>
        <Text style={styles.heading}>Acesse sua conta</Text>
        <Text style={styles.description}>
          Insira suas credenciais para acompanhar as obras em tempo real
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 16,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#2C3E7F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    letterSpacing: 1,
    marginBottom: 24,
  },
  textContainer: {
    alignItems: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});
