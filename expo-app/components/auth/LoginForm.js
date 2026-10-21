import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AppIcon from '../common/AppIcon';
import { validateEmail } from '../../src/utils/validation';

export default function LoginForm({ onLogin, loading, error, onDismissError }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleLogin = () => {
    const emailVal = validateEmail(email, { required: true });
    if (!emailVal.isValid) {
      Alert.alert('Atenção', emailVal.message);
      return;
    }

    if (!senha.trim()) {
      Alert.alert('Atenção', 'Por favor, informe sua senha.');
      return;
    }

    onLogin(email.trim(), senha);
  };

  return (
    <View style={styles.container}>
      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <View style={styles.errorContent}>
            <AppIcon name="alert" size={16} color="#C62828" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
          <TouchableOpacity
            onPress={onDismissError}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppIcon name="close" size={16} color="#C62828" />
          </TouchableOpacity>
        </View>
      )}

      {/* Email Field */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>E-MAIL CORPORATIVO</Text>
        <View style={styles.inputContainer}>
          <AppIcon name="mail" size={18} color="#94A3B8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="seu.email@empresa.com.br"
            placeholderTextColor="#CCC"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Password Field */}
      <View style={styles.fieldContainer}>
        <View style={styles.labelContainer}>
          <Text style={styles.label}>SENHA</Text>
          <TouchableOpacity>
            <Text style={styles.forgotPassword}>Esqueceu a senha?</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputContainer}>
          <AppIcon name="lock" size={18} color="#94A3B8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor="#CCC"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!mostrarSenha}
            editable={!loading}
          />
          <TouchableOpacity
            onPress={() => setMostrarSenha(!mostrarSenha)}
            style={styles.eyeButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppIcon name={mostrarSenha ? 'eye-off' : 'eye'} size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Login Button */}
      <TouchableOpacity
        style={[styles.loginButton, !email || !senha || loading ? styles.loginButtonDisabled : {}]}
        onPress={handleLogin}
        disabled={!email || !senha || loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <>
            <Text style={styles.loginButtonText}>Entrar no Sistema</Text>
            <AppIcon name="forward" size={18} color="#FFF" />
          </>
        )}
      </TouchableOpacity>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Precisa de acesso? <Text style={styles.footerLink}>Contate o Administrador da Obra</Text>
        </Text>
        <Text style={styles.footerSmall}>
          BuildFlow v2.4 • Segurança de Dados Criptografada
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#C62828',
  },
  errorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  errorText: {
    fontSize: 12,
    color: '#C62828',
    fontWeight: '600',
    flex: 1,
  },
  fieldContainer: {
    marginBottom: 24,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
    letterSpacing: 0.5,
  },
  forgotPassword: {
    fontSize: 12,
    color: '#2C3E7F',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: '#333',
  },
  eyeButton: {
    padding: 4,
  },
  loginButton: {
    backgroundColor: '#2C3E7F',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    elevation: 3,
    shadowColor: '#2C3E7F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#B0B8D4',
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    marginTop: 'auto',
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerLink: {
    color: '#2C3E7F',
    fontWeight: '700',
  },
  footerSmall: {
    fontSize: 11,
    color: '#CCC',
  },
});
