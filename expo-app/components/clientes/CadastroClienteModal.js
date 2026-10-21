import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AppIcon from '../common/AppIcon';
import { buscarEnderecoPorCep } from '../../services/cep';
import {
  formatCPF,
  formatPhone,
  formatCEP,
  validateCPF,
  validatePhone,
  validateCEP,
  validateEmail,
  validateUF,
  validateRequired,
} from '../../src/utils/validation';

export default function CadastroClienteModal({ visible, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });

  const [loadingCep, setLoadingCep] = useState(false);

  const handleBuscaCep = async () => {
    const cepVal = validateCEP(formData.cep, { required: true });
    if (!cepVal.isValid) {
      Alert.alert('Atenção', cepVal.message);
      return;
    }

    setLoadingCep(true);
    try {
      const endereco = await buscarEnderecoPorCep(formData.cep);
      setFormData((prev) => ({
        ...prev,
        street: endereco.rua || prev.street,
        neighborhood: endereco.bairro || prev.neighborhood,
        city: endereco.cidade || prev.city,
        state: endereco.estado || prev.state,
      }));
      Alert.alert('Sucesso', 'Endereço preenchido automaticamente');
    } catch (error) {
      Alert.alert('Erro ao buscar CEP', error.message || 'CEP não encontrado');
    } finally {
      setLoadingCep(false);
    }
  };

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Nome Completo');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    const cpfVal = validateCPF(formData.cpf, { required: true });
    if (!cpfVal.isValid) {
      Alert.alert('Atenção', cpfVal.message);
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

    const cepVal = validateCEP(formData.cep, { required: false });
    if (!cepVal.isValid) {
      Alert.alert('Atenção', cepVal.message);
      return;
    }

    const stateVal = validateUF(formData.state, { required: false });
    if (!stateVal.isValid) {
      Alert.alert('Atenção', stateVal.message);
      return;
    }

    const addressObj = {
      street: formData.street || '',
      number: formData.number || '',
      complement: formData.complement || '',
      neighborhood: formData.neighborhood || '',
      city: formData.city || '',
      state: formData.state ? formData.state.toUpperCase() : '',
      cep: formData.cep || '',
    };

    onSave({
      name: formData.name.trim(),
      cpf: formData.cpf.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: JSON.stringify(addressObj),
    });
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      cpf: '',
      email: '',
      phone: '',
      cep: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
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
          <Text style={styles.title}>Cadastrar Novo Cliente</Text>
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

          {/* CPF */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CPF</Text>
            <TextInput
              style={styles.input}
              placeholder="000.000.000-00"
              keyboardType="numeric"
              maxLength={14}
              value={formData.cpf}
              onChangeText={(value) => handleInputChange('cpf', formatCPF(value))}
            />
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>E-mail Corporativo</Text>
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

          <Text style={styles.sectionTitle}>Endereço</Text>

          {/* CEP */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CEP</Text>
            <View style={styles.cepContainer}>
              <TextInput
                style={styles.cepInput}
                placeholder="00000-000"
                keyboardType="numeric"
                maxLength={9}
                value={formData.cep}
                onChangeText={(value) => handleInputChange('cep', formatCEP(value))}
              />
              <TouchableOpacity
                style={styles.buscarButton}
                onPress={handleBuscaCep}
                disabled={loadingCep}
              >
                {loadingCep ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <AppIcon name="search" size={16} color="#FFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Estado */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Estado (UF)</Text>
            <TextInput
              style={styles.input}
              placeholder="SP"
              maxLength={2}
              autoCapitalize="characters"
              autoCorrect={false}
              value={formData.state}
              onChangeText={(value) =>
                handleInputChange('state', value.slice(0, 2).toUpperCase())
              }
            />
          </View>

          {/* Cidade */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Cidade</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite a cidade"
              value={formData.city}
              onChangeText={(value) => handleInputChange('city', value)}
            />
          </View>

          {/* Bairro */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Bairro</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o bairro"
              value={formData.neighborhood}
              onChangeText={(value) => handleInputChange('neighborhood', value)}
            />
          </View>

          {/* Rua */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Rua</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome da rua"
              value={formData.street}
              onChangeText={(value) => handleInputChange('street', value)}
            />
          </View>

          {/* Número */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Número</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o número"
              keyboardType="numeric"
              value={formData.number}
              onChangeText={(value) => handleInputChange('number', value)}
            />
          </View>

          {/* Complemento */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Complemento</Text>
            <TextInput
              style={styles.input}
              placeholder="Apto, sala, etc (opcional)"
              value={formData.complement}
              onChangeText={(value) => handleInputChange('complement', value)}
            />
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
    marginTop: 16,
    marginBottom: 12,
  },
  cepContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  cepInput: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  buscarButton: {
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buscarButtonText: {
    fontSize: 16,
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
