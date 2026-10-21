import { useState, useEffect } from 'react';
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

export default function EditarClienteModal({ visible, cliente, onClose, onSave }) {
  const [formData, setFormData] = useState({
    nome: '',
    cargo: '',
    email: '',
    telefone: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
  });

  const [loadingCep, setLoadingCep] = useState(false);

  useEffect(() => {
    if (cliente) {
      let endereco = {};
      if (typeof cliente.address === 'string') {
        try {
          const parsed = JSON.parse(cliente.address);
          endereco = parsed && typeof parsed === 'object' ? parsed : { street: cliente.address };
        } catch {
          // Endereço em texto simples (ex.: "Rua X, 120 - Centro")
          endereco = { street: cliente.address };
        }
      } else {
        endereco = cliente.address || {};
      }

      setFormData({
        nome: cliente.name || '',
        cargo: formatCPF(cliente.cpf || ''),
        email: cliente.email || '',
        telefone: formatPhone(cliente.phone || ''),
        cep: formatCEP(endereco.cep || ''),
        rua: endereco.street || '',
        numero: endereco.number || '',
        complemento: endereco.complement || '',
        bairro: endereco.neighborhood || '',
        cidade: endereco.city || '',
        estado: (endereco.state || '').slice(0, 2).toUpperCase(),
      });
    }
  }, [cliente, visible]);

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
        rua: endereco.rua || prev.rua,
        bairro: endereco.bairro || prev.bairro,
        cidade: endereco.cidade || prev.cidade,
        estado: endereco.estado || prev.estado,
      }));
      Alert.alert('Sucesso', 'Endereço preenchido automaticamente');
    } catch (error) {
      Alert.alert('Erro ao buscar CEP', error.message || 'CEP não encontrado');
    } finally {
      setLoadingCep(false);
    }
  };

  const handleSave = () => {
    const nomeVal = validateRequired(formData.nome, 'Nome Completo');
    if (!nomeVal.isValid) {
      Alert.alert('Atenção', nomeVal.message);
      return;
    }

    const emailVal = validateEmail(formData.email, { required: true });
    if (!emailVal.isValid) {
      Alert.alert('Atenção', emailVal.message);
      return;
    }

    // Se CPF foi preenchido, valida os dígitos verificadores
    if (formData.cargo) {
      const cpfVal = validateCPF(formData.cargo, { required: false });
      if (!cpfVal.isValid) {
        Alert.alert('Atenção', cpfVal.message);
        return;
      }
    }

    const phoneVal = validatePhone(formData.telefone, { required: false });
    if (!phoneVal.isValid) {
      Alert.alert('Atenção', phoneVal.message);
      return;
    }

    const cepVal = validateCEP(formData.cep, { required: false });
    if (!cepVal.isValid) {
      Alert.alert('Atenção', cepVal.message);
      return;
    }

    const stateVal = validateUF(formData.estado, { required: false });
    if (!stateVal.isValid) {
      Alert.alert('Atenção', stateVal.message);
      return;
    }

    const addressObj = {
      street: formData.rua || '',
      number: formData.numero || '',
      complement: formData.complemento || '',
      neighborhood: formData.bairro || '',
      city: formData.cidade || '',
      state: formData.estado ? formData.estado.toUpperCase() : '',
      cep: formData.cep || '',
    };

    onSave({
      name: formData.nome.trim(),
      cpf: formData.cargo.trim(),
      email: formData.email.trim(),
      phone: formData.telefone.trim(),
      address: JSON.stringify(addressObj),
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
          <Text style={styles.title}>Editar Cliente</Text>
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
              value={formData.nome}
              onChangeText={(value) => handleInputChange('nome', value)}
            />
          </View>

          {/* Cargo (CPF) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CPF</Text>
            <TextInput
              style={styles.input}
              placeholder="000.000.000-00"
              keyboardType="numeric"
              maxLength={14}
              value={formData.cargo}
              onChangeText={(value) => handleInputChange('cargo', formatCPF(value))}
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
              value={formData.telefone}
              onChangeText={(value) => handleInputChange('telefone', formatPhone(value))}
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
              value={formData.estado}
              onChangeText={(value) =>
                handleInputChange('estado', value.slice(0, 2).toUpperCase())
              }
            />
          </View>

          {/* Cidade */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Cidade</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite a cidade"
              value={formData.cidade}
              onChangeText={(value) => handleInputChange('cidade', value)}
            />
          </View>

          {/* Bairro */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Bairro</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o bairro"
              value={formData.bairro}
              onChangeText={(value) => handleInputChange('bairro', value)}
            />
          </View>

          {/* Rua */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Rua</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome da rua"
              value={formData.rua}
              onChangeText={(value) => handleInputChange('rua', value)}
            />
          </View>

          {/* Número */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Número</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o número"
              keyboardType="numeric"
              value={formData.numero}
              onChangeText={(value) => handleInputChange('numero', value)}
            />
          </View>

          {/* Complemento */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Complemento</Text>
            <TextInput
              style={styles.input}
              placeholder="Apto, sala, etc (opcional)"
              value={formData.complemento}
              onChangeText={(value) => handleInputChange('complemento', value)}
            />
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
