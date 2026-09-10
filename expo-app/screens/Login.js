import { useState } from 'react';
import { StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from '../services/api';
import LoginHeader from '../components/auth/LoginHeader';
import LoginForm from '../components/auth/LoginForm';

export default function Login({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleLogin = async (email, senha) => {
    setLoading(true);
    try {
      // TODO: Integrar com API real de login
      // const response = await api.post('/auth/login', { email, senha });
      
      // Por enquanto, apenas valida localmente
      if (email && senha) {
        console.log('Login com sucesso:', email);
        // Simulando delay de requisição
        setTimeout(() => {
          onLoginSuccess();
          setLoading(false);
        }, 1000);
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LoginHeader />
        <LoginForm onLogin={handleLogin} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
});
