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
import { customerRepository, userRepository } from '../../src/database/repositories';
import { buscarEnderecoPorCep } from '../../src/services/cep';
import { useAuth } from '../../src/hooks';
import {
  formatCEP,
  formatDateBR,
  parseDateBRToISO,
  getTodayDateBR,
  validateCEP,
  validateDateBR,
  validateRequired,
  validatePositiveNumber,
} from '../../src/utils/validation';

export default function CadastroProjetoModal({ visible, onClose, onSave }) {
  const { user: currentUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'IN_PROGRESS',
    customer_id: null,
    user_id: null,
    total_value: '',
    start_date: getTodayDateBR(),
    estimated_date: '',
    zip_code: '',
    city: '',
    address: '',
  });

  const [customersList, setCustomersList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);

  // Estados para modais de seleção (Cliente e Responsável)
  const [selectingCustomer, setSelectingCustomer] = useState(false);
  const [selectingUser, setSelectingUser] = useState(false);

  // Carrega clientes e usuários do SQLite local sempre que o modal abrir
  useEffect(() => {
    if (visible) {
      loadDependencies();
    }
  }, [visible]);

  const loadDependencies = async () => {
    setLoadingData(true);
    try {
      const [customers, users] = await Promise.all([
        customerRepository.getAll(),
        userRepository.getAll(),
      ]);

      setCustomersList(customers || []);
      setUsersList(users || []);

      // Auto-seleciona o usuário logado como responsável se existir
      if (currentUser?.id) {
        setFormData((prev) => ({
          ...prev,
          user_id: prev.user_id || currentUser.id,
        }));
      } else if (users && users.length > 0 && !formData.user_id) {
        setFormData((prev) => ({
          ...prev,
          user_id: users[0].id,
        }));
      }

      // Se houver apenas um cliente cadastrado, auto-seleciona
      if (customers && customers.length === 1 && !formData.customer_id) {
        setFormData((prev) => ({
          ...prev,
          customer_id: customers[0].id,
        }));
      }
    } catch (err) {
      console.error('[CadastroProjetoModal] Erro ao carregar dependências:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleBuscaCep = async () => {
    const cepVal = validateCEP(formData.zip_code, { required: true });
    if (!cepVal.isValid) {
      Alert.alert('Atenção', cepVal.message);
      return;
    }

    setLoadingCep(true);
    try {
      const endereco = await buscarEnderecoPorCep(formData.zip_code);
      setFormData((prev) => ({
        ...prev,
        city: endereco.cidade || prev.city,
        address: endereco.rua
          ? `${endereco.rua}${endereco.bairro ? ` - ${endereco.bairro}` : ''}`
          : prev.address,
      }));
      Alert.alert('Sucesso', 'Endereço localizado com sucesso!');
    } catch (error) {
      Alert.alert('Erro ao buscar CEP', error.message || 'CEP não encontrado');
    } finally {
      setLoadingCep(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      status: 'IN_PROGRESS',
      customer_id: null,
      user_id: currentUser?.id || (usersList[0]?.id ?? null),
      total_value: '',
      start_date: getTodayDateBR(),
      estimated_date: '',
      zip_code: '',
      city: '',
      address: '',
    });
    setSelectingCustomer(false);
    setSelectingUser(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Nome do projeto/obra');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    if (!formData.customer_id) {
      Alert.alert('Atenção', 'Selecione o cliente responsável pelo projeto');
      return;
    }

    if (!formData.user_id) {
      Alert.alert('Atenção', 'Selecione o engenheiro/responsável pelo projeto');
      return;
    }

    const startDateVal = validateDateBR(formData.start_date, {
      required: true,
      fieldName: 'Data de início',
    });
    if (!startDateVal.isValid) {
      Alert.alert('Atenção', startDateVal.message);
      return;
    }

    let estDateISO = null;
    if (formData.estimated_date) {
      const estDateVal = validateDateBR(formData.estimated_date, {
        required: false,
        fieldName: 'Previsão de término',
      });
      if (!estDateVal.isValid) {
        Alert.alert('Atenção', estDateVal.message);
        return;
      }
      estDateISO = estDateVal.iso || parseDateBRToISO(formData.estimated_date);
    }

    if (formData.zip_code) {
      const cepVal = validateCEP(formData.zip_code, { required: false });
      if (!cepVal.isValid) {
        Alert.alert('Atenção', cepVal.message);
        return;
      }
    }

    // Processa valor total
    let totalValueNum = 0;
    if (formData.total_value) {
      const valCheck = validatePositiveNumber(formData.total_value, 'Valor estimado');
      if (!valCheck.isValid) {
        Alert.alert('Atenção', valCheck.message);
        return;
      }
      totalValueNum = valCheck.parsed;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      status: formData.status,
      start_date: startDateVal.iso || parseDateBRToISO(formData.start_date),
      estimated_date: estDateISO,
      completion_date: null,
      address: formData.address.trim() || null,
      city: formData.city.trim() || null,
      zip_code: formData.zip_code.trim() || null,
      total_value: totalValueNum,
      customer_id: Number(formData.customer_id),
      user_id: Number(formData.user_id),
    };

    onSave(payload);
    resetForm();
  };

  const selectedCustomer = customersList.find((c) => c.id === formData.customer_id);
  const selectedUser = usersList.find((u) => u.id === formData.user_id);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.title}>Novo Projeto / Obra</Text>
          <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <AppIcon name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {loadingData ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color="#2C3E7F" size="small" />
              <Text style={styles.loadingText}>Carregando dados...</Text>
            </View>
          ) : null}

          {/* Nome do Projeto */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>NOME DA OBRA *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Residência Alpha 04, Reforma Comercial"
              placeholderTextColor="#999"
              value={formData.name}
              onChangeText={(val) => handleInputChange('name', val)}
            />
          </View>

          {/* Cliente */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CLIENTE (CONTRATANTE) *</Text>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                !formData.customer_id && styles.selectorButtonEmpty,
              ]}
              onPress={() => setSelectingCustomer((prev) => !prev)}
            >
              <View style={styles.selectorLabelRow}>
                <AppIcon
                  name="people"
                  size={16}
                  color={selectedCustomer ? '#2C3E7F' : '#94A3B8'}
                />
                <Text
                  style={[
                    styles.selectorButtonText,
                    !formData.customer_id && styles.selectorPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedCustomer
                    ? selectedCustomer.name
                    : 'Selecione um cliente cadastrado...'}
                </Text>
              </View>
              <AppIcon
                name={selectingCustomer ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {selectingCustomer && (
              <View style={styles.optionsList}>
                {customersList.length === 0 ? (
                  <Text style={styles.emptyListText}>
                    Nenhum cliente cadastrado. Cadastre um cliente antes na aba de Clientes.
                  </Text>
                ) : (
                  customersList.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.optionItem,
                        formData.customer_id === item.id && styles.optionItemSelected,
                      ]}
                      onPress={() => {
                        handleInputChange('customer_id', item.id);
                        setSelectingCustomer(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionTitle,
                          formData.customer_id === item.id && styles.optionTitleSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                      {item.cpf ? <Text style={styles.optionSubtitle}>CPF: {item.cpf}</Text> : null}
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </View>

          {/* Engenheiro / Responsável */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>RESPONSÁVEL TÉCNICO / ENGENHEIRO *</Text>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                !formData.user_id && styles.selectorButtonEmpty,
              ]}
              onPress={() => setSelectingUser((prev) => !prev)}
            >
              <View style={styles.selectorLabelRow}>
                <AppIcon
                  name="person"
                  size={16}
                  color={selectedUser ? '#2C3E7F' : '#94A3B8'}
                />
                <Text
                  style={[
                    styles.selectorButtonText,
                    !formData.user_id && styles.selectorPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedUser
                    ? selectedUser.name
                    : 'Selecione o engenheiro responsável...'}
                </Text>
              </View>
              <AppIcon
                name={selectingUser ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {selectingUser && (
              <View style={styles.optionsList}>
                {usersList.length === 0 ? (
                  <Text style={styles.emptyListText}>
                    Nenhum usuário cadastrado.
                  </Text>
                ) : (
                  usersList.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.optionItem,
                        formData.user_id === item.id && styles.optionItemSelected,
                      ]}
                      onPress={() => {
                        handleInputChange('user_id', item.id);
                        setSelectingUser(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionTitle,
                          formData.user_id === item.id && styles.optionTitleSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                      <Text style={styles.optionSubtitle}>
                        {item.role === 'ADMIN' ? 'Admin' : 'Engenheiro'}
                        {item.crea ? ` • CREA: ${item.crea}` : ''}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </View>

          {/* Status do Projeto */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>STATUS INICIAL</Text>
            <View style={styles.statusButtonsContainer}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  formData.status === 'IN_PROGRESS' && styles.statusButtonActive,
                ]}
                onPress={() => handleInputChange('status', 'IN_PROGRESS')}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    formData.status === 'IN_PROGRESS' && styles.statusButtonTextActive,
                  ]}
                >
                  Em Andamento
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  formData.status === 'PENDING' && styles.statusButtonActive,
                ]}
                onPress={() => handleInputChange('status', 'PENDING')}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    formData.status === 'PENDING' && styles.statusButtonTextActive,
                  ]}
                >
                  Pendente
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  formData.status === 'COMPLETED' && styles.statusButtonActive,
                ]}
                onPress={() => handleInputChange('status', 'COMPLETED')}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    formData.status === 'COMPLETED' && styles.statusButtonTextActive,
                  ]}
                >
                  Concluído
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Valor Estimado / Contrato */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>VALOR ESTIMADO DA OBRA (R$)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 450000.00"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={formData.total_value}
              onChangeText={(val) => handleInputChange('total_value', val)}
            />
          </View>

          {/* Datas */}
          <View style={styles.row}>
            <View style={[styles.fieldContainer, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>DATA DE INÍCIO (DD/MM/AAAA) *</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={10}
                value={formData.start_date}
                onChangeText={(val) => handleInputChange('start_date', formatDateBR(val))}
              />
            </View>

            <View style={[styles.fieldContainer, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>PREVISÃO DE TÉRMINO</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={10}
                value={formData.estimated_date}
                onChangeText={(val) => handleInputChange('estimated_date', formatDateBR(val))}
              />
            </View>
          </View>

          {/* Descrição */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>DESCRIÇÃO DETALHADA</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Detalhes sobre a obra, escopo, especificações..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(val) => handleInputChange('description', val)}
            />
          </View>

          {/* Seção de Endereço */}
          <Text style={styles.sectionTitle}>Localização da Obra</Text>

          {/* CEP com Busca */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CEP DA OBRA</Text>
            <View style={styles.cepContainer}>
              <TextInput
                style={styles.cepInput}
                placeholder="00000-000"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={9}
                value={formData.zip_code}
                onChangeText={(val) => handleInputChange('zip_code', formatCEP(val))}
              />
              <TouchableOpacity
                style={styles.buscarButton}
                onPress={handleBuscaCep}
                disabled={loadingCep}
              >
                {loadingCep ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <View style={styles.buscarBtnContent}>
                    <AppIcon name="search" size={14} color="#FFF" />
                    <Text style={styles.buscarButtonText}>Buscar</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Cidade */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>CIDADE</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: São Paulo, Blumenau"
              placeholderTextColor="#999"
              value={formData.city}
              onChangeText={(val) => handleInputChange('city', val)}
            />
          </View>

          {/* Endereço / Logradouro */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>ENDEREÇO / LOGRADOURO</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Rua das Acácias, 45, Condomínio Solar"
              placeholderTextColor="#999"
              value={formData.address}
              onChangeText={(val) => handleInputChange('address', val)}
            />
          </View>

          {/* Botões de Ação */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Criar Projeto</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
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
    fontSize: 22,
    color: '#999',
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 12,
    color: '#666',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 11,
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
  textArea: {
    minHeight: 80,
    paddingTop: 10,
  },
  selectorButton: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorButtonEmpty: {
    borderColor: '#CBD5E1',
  },
  selectorLabelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectorButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  buscarBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  selectorPlaceholder: {
    color: '#888',
    fontWeight: 'normal',
  },
  selectorArrow: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  optionsList: {
    marginTop: 6,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    maxHeight: 180,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  optionItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  optionItemSelected: {
    backgroundColor: '#EEF2FF',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  optionTitleSelected: {
    color: '#2C3E7F',
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  emptyListText: {
    padding: 12,
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
  },
  statusButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
  },
  statusButtonTextActive: {
    color: '#FFF',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
    marginTop: 10,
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
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buscarButtonText: {
    fontSize: 13,
    color: '#FFF',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});
