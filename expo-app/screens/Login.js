import { useState } from 'react';
import { StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { auth, setAuthToken } from '../services/api';
import LoginHeader from '../components/auth/LoginHeader';
import LoginForm from '../components/auth/LoginForm';

export default function Login({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      console.log('Enviando requisição de login para:', email);
      const response = await auth.login(email, password);
      console.log('Resposta do servidor:', response);
      
      if (response && response.access_token) {
        console.log('Login com sucesso!');
        // Store the token globally for API calls
        setAuthToken(response.access_token);
        onLoginSuccess();
      } else {
        setError('Credenciais inválidas. Tente novamente.');
      }
    } catch (err) {
      console.error('Erro ao fazer login:', err.message);
      setError('Erro ao conectar ao servidor. Verifique sua conexão e tente novamente.');
    } finally {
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
        <LoginForm
          onLogin={handleLogin}
          loading={loading}
          error={error}
          onDismissError={() => setError(null)}
        />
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
