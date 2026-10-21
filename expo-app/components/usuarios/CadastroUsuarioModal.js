import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import AppIcon from '../common/AppIcon';
import {
  formatPhone,
  validatePhone,
  validateEmail,
  validateRequired,
} from '../../src/utils/validation';

export default function CadastroUsuarioModal({ visible, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    crea: '',
    phone: '',
    role: 'ENGINEER',
  });

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Nome Completo');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    const emailVal = validateEmail(formData.email, { required: true });
    if (!emailVal.isValid) {
      Alert.alert('Atenção', emailVal.message);
      return;
    }

    const passVal = validateRequired(formData.password, 'Senha', 6);
    if (!passVal.isValid) {
      Alert.alert('Atenção', passVal.message);
      return;
    }

    const phoneVal = validatePhone(formData.phone, { required: false });
    if (!phoneVal.isValid) {
      Alert.alert('Atenção', phoneVal.message);
      return;
    }

    onSave({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      crea: formData.crea.trim(),
      phone: formData.phone.trim(),
      role: formData.role,
    });
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      crea: '',
      phone: '',
      role: 'ENGINEER',
    });
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Cadastrar Novo Usuário</Text>
          <TouchableOpacity onPress={handleClose}>
            <AppIcon name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Nome */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Nome Completo</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome"
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
            />
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="seu.email@empresa.com.br"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
            />
          </View>

          {/* Senha */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Senha (mínimo 6 caracteres)</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite uma senha"
              secureTextEntry
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
            />
          </View>

          {/* CREA */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CREA (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o CREA"
              value={formData.crea}
              onChangeText={(value) => handleInputChange('crea', value)}
            />
          </View>

          {/* Telefone */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Telefone (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="(11) 99999-9999"
              keyboardType="phone-pad"
              maxLength={15}
              value={formData.phone}
              onChangeText={(value) => handleInputChange('phone', formatPhone(value))}
            />
          </View>

          {/* Tipo */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Tipo de Usuário</Text>
            <View style={styles.roleButtons}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  formData.role === 'ENGINEER' && styles.roleButtonActive,
                ]}
                onPress={() => handleInputChange('role', 'ENGINEER')}
              >
                <Text
                  style={[
                    styles.roleButtonText,
                    formData.role === 'ENGINEER' && styles.roleButtonTextActive,
                  ]}
                >
                  Engenheiro
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  formData.role === 'ADMIN' && styles.roleButtonActive,
                ]}
                onPress={() => handleInputChange('role', 'ADMIN')}
              >
                <Text
                  style={[
                    styles.roleButtonText,
                    formData.role === 'ADMIN' && styles.roleButtonTextActive,
                  ]}
                >
                  Admin
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Cadastrar</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  closeIcon: {
    fontSize: 24,
    color: '#999',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  roleButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  roleButtonActive: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  roleButtonTextActive: {
    color: '#FFF',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
});
