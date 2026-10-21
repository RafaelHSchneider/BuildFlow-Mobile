import { useState, useEffect } from 'react';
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

export default function EditarUsuarioModal({ visible, usuario, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    crea: '',
    phone: '',
    role: 'ENGINEER',
    is_active: true,
  });

  useEffect(() => {
    if (usuario) {
      setFormData({
        name: usuario.name || '',
        email: usuario.email || '',
        crea: usuario.crea || '',
        phone: formatPhone(usuario.phone || ''),
        role: usuario.role || 'ENGINEER',
        is_active: usuario.is_active !== undefined ? usuario.is_active : true,
      });
    }
  }, [usuario, visible]);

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

    const phoneVal = validatePhone(formData.phone, { required: false });
    if (!phoneVal.isValid) {
      Alert.alert('Atenção', phoneVal.message);
      return;
    }

    onSave({
      name: formData.name.trim(),
      email: formData.email.trim(),
      crea: formData.crea.trim(),
      phone: formData.phone.trim(),
      role: formData.role,
      is_active: formData.is_active,
    });
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Editar Usuário</Text>
          <TouchableOpacity onPress={onClose}>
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

          {/* CREA */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CREA</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o CREA"
              value={formData.crea}
              onChangeText={(value) => handleInputChange('crea', value)}
            />
          </View>

          {/* Telefone */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Telefone</Text>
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

          {/* Status */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.statusButtons}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  formData.is_active && styles.statusButtonActive,
                ]}
                onPress={() => handleInputChange('is_active', true)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    formData.is_active && styles.statusButtonTextActive,
                  ]}
                >
                  Ativo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  !formData.is_active && styles.statusButtonInactive,
                ]}
                onPress={() => handleInputChange('is_active', false)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    !formData.is_active && styles.statusButtonTextInactive,
                  ]}
                >
                  Inativo
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Salvar</Text>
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
  statusButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  statusButtonInactive: {
    backgroundColor: '#CCC',
    borderColor: '#CCC',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  statusButtonTextActive: {
    color: '#FFF',
  },
  statusButtonTextInactive: {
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
