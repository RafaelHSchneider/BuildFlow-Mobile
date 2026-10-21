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
  validateRequired,
  validateDateBR,
  formatDateBR,
  parseDateBRToISO,
  getTodayDateBR,
} from '../../src/utils/validation';

export default function CadastroTarefaModal({
  visible,
  etapas = [],
  etapaPreSelecionadaId = null,
  onClose,
  onSave,
}) {
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    phase_id: null,
    estimated_date: '',
    completion_date: '',
    isCompleted: false,
  });

  const [selectingPhase, setSelectingPhase] = useState(false);

  useEffect(() => {
    if (visible) {
      const defaultPhaseId =
        etapaPreSelecionadaId && etapaPreSelecionadaId !== 'todas'
          ? Number(etapaPreSelecionadaId)
          : etapas.length > 0
            ? etapas[0].id
            : null;

      setFormData({
        name: '',
        description: '',
        phase_id: defaultPhaseId,
        estimated_date: '',
        completion_date: '',
        isCompleted: false,
      });
      setSelectingPhase(false);
    }
  }, [visible, etapaPreSelecionadaId, etapas]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleToggleCompleted = () => {
    setFormData((prev) => {
      const nextCompleted = !prev.isCompleted;
      return {
        ...prev,
        isCompleted: nextCompleted,
        completion_date: nextCompleted
          ? prev.completion_date || getTodayDateBR()
          : '',
      };
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      phase_id: null,
      estimated_date: '',
      completion_date: '',
      isCompleted: false,
    });
    setSelectingPhase(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Título da tarefa');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    if (!formData.phase_id) {
      Alert.alert('Atenção', 'Selecione a etapa à qual esta tarefa pertence');
      return;
    }

    let estISO = null;
    if (formData.estimated_date) {
      const estVal = validateDateBR(formData.estimated_date, { required: false, fieldName: 'Prazo estimado' });
      if (!estVal.isValid) {
        Alert.alert('Atenção', estVal.message);
        return;
      }
      estISO = estVal.iso || parseDateBRToISO(formData.estimated_date);
    }

    let compISO = null;
    if (formData.isCompleted && formData.completion_date) {
      const compVal = validateDateBR(formData.completion_date, { required: false, fieldName: 'Data de conclusão' });
      if (!compVal.isValid) {
        Alert.alert('Atenção', compVal.message);
        return;
      }
      compISO = compVal.iso || parseDateBRToISO(formData.completion_date);
    } else if (formData.isCompleted) {
      compISO = parseDateBRToISO(getTodayDateBR());
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      phase_id: Number(formData.phase_id),
      estimated_date: estISO,
      completion_date: compISO,
    };

    onSave(payload);
    resetForm();
  };

  const selectedEtapa = etapas.find((e) => e.id === formData.phase_id);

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
          <Text style={styles.title}>Nova Tarefa</Text>
          <TouchableOpacity
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <AppIcon name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Título / Nome da Tarefa */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>TÍTULO DA TAREFA *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Armação dos pilares, Instalar conduítes"
              placeholderTextColor="#999"
              value={formData.name}
              onChangeText={(val) => handleInputChange('name', val)}
            />
          </View>

          {/* Seleção de Etapa */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>ETAPA PERTENCENTE *</Text>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                !formData.phase_id && styles.selectorButtonEmpty,
              ]}
              onPress={() => setSelectingPhase((prev) => !prev)}
            >
              <View style={styles.selectorLabelRow}>
                <AppIcon
                  name="layers"
                  size={16}
                  color={selectedEtapa ? '#2C3E7F' : '#94A3B8'}
                />
                <Text
                  style={[
                    styles.selectorButtonText,
                    !formData.phase_id && styles.selectorPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedEtapa
                    ? (selectedEtapa.name || selectedEtapa.nome)
                    : 'Selecione a etapa da obra...'}
                </Text>
              </View>
              <AppIcon
                name={selectingPhase ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {selectingPhase && (
              <View style={styles.optionsList}>
                {etapas.length === 0 ? (
                  <Text style={styles.emptyListText}>
                    Nenhuma etapa cadastrada. Cadastre uma etapa antes de criar tarefas.
                  </Text>
                ) : (
                  etapas.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.optionItem,
                        formData.phase_id === item.id && styles.optionItemSelected,
                      ]}
                      onPress={() => {
                        handleInputChange('phase_id', item.id);
                        setSelectingPhase(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionTitle,
                          formData.phase_id === item.id && styles.optionTitleSelected,
                        ]}
                      >
                        {item.name || item.nome}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </View>

          {/* Prazo Estimado */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>PRAZO DE CONCLUSÃO ESTIMADO (DD/MM/AAAA)</Text>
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

          {/* Toggle Concluída */}
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[
                styles.checkboxBox,
                formData.isCompleted && styles.checkboxBoxChecked,
              ]}
              onPress={handleToggleCompleted}
            >
              {formData.isCompleted && (
                <AppIcon name="checkmark" size={13} color="#FFF" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handleToggleCompleted}>
              <Text style={styles.checkboxLabel}>Marcar como já concluída</Text>
            </TouchableOpacity>
          </View>

          {/* Data de Conclusão (se concluída) */}
          {formData.isCompleted && (
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>DATA DA CONCLUSÃO (DD/MM/AAAA)</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={10}
                value={formData.completion_date}
                onChangeText={(val) => handleInputChange('completion_date', formatDateBR(val))}
              />
            </View>
          )}

          {/* Descrição / Observações */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>DESCRIÇÃO / OBSERVAÇÕES</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Detalhes sobre a execução, ferramentas necessárias, orientações..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(val) => handleInputChange('description', val)}
            />
          </View>

          {/* Botões de Ação */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Criar Tarefa</Text>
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
  fieldContainer: {
    marginBottom: 16,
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
    paddingVertical: 12,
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
  emptyListText: {
    padding: 12,
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    marginTop: 4,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#999',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  checkboxBoxChecked: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  checkmarkText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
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
