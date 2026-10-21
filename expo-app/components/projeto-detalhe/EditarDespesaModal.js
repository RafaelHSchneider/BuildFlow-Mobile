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
  validateDateBR,
  formatDateBR,
  formatISOToDateBR,
  parseDateBRToISO,
} from '../../src/utils/validation';

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export default function EditarDespesaModal({
  visible,
  despesa,
  onClose,
  onSave,
}) {
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [value, setValue] = useState('');

  useEffect(() => {
    if (despesa && visible) {
      setDescription(despesa.description || '');
      setExpenseDate(formatISOToDateBR(despesa.expense_date || ''));
      setValue(despesa.value !== undefined ? String(despesa.value) : '');
    }
  }, [despesa, visible]);

  if (!despesa) return null;

  const isMaterial = despesa.type === 'MATERIAL';

  const handleSave = () => {
    const dateVal = validateDateBR(expenseDate, { required: true, fieldName: 'Data da despesa' });
    if (!dateVal.isValid) {
      Alert.alert('Atenção', dateVal.message);
      return;
    }

    let parsedValue = Number(value.replace(',', '.'));
    if (!isMaterial) {
      if (isNaN(parsedValue) || parsedValue <= 0) {
        Alert.alert('Atenção', 'Informe um valor válido e maior que zero');
        return;
      }
    } else {
      parsedValue = Number(despesa.value) || 0;
    }

    const payload = {
      description: description.trim() || null,
      expense_date: dateVal.iso || parseDateBRToISO(expenseDate),
      value: parsedValue,
    };

    onSave(despesa.id, payload);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Editar Despesa</Text>
              <Text style={styles.modalSubtitle}>
                Atualize os detalhes desta despesa
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <AppIcon name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Informações fixas da despesa */}
            <View style={styles.infoBox}>
              <View style={styles.infoBoxTitleRow}>
                <AppIcon
                  name={despesa.type === 'MATERIAL' ? 'cube' : despesa.type === 'SERVICE' ? 'construct' : 'car'}
                  size={16}
                  color="#2C3E7F"
                />
                <Text style={styles.infoBoxTitle}>
                  {despesa.type === 'MATERIAL' ? 'Despesa de Material' : despesa.type === 'SERVICE' ? 'Despesa de Serviço' : 'Despesa de Transporte'}
                </Text>
              </View>
              {Boolean(despesa.task_name) && (
                <Text style={styles.infoBoxSub}>
                  Tarefa: {despesa.task_name}
                </Text>
              )}
              {isMaterial && (Boolean(despesa.material_name) || Boolean(despesa.items?.[0]?.material_name)) && (
                <Text style={styles.infoBoxSub}>
                  Material: {despesa.material_name || despesa.items?.[0]?.material_name}
                </Text>
              )}
            </View>

            {/* Valor da Despesa */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>VALOR TOTAL (R$) *</Text>
              {isMaterial ? (
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>
                    {formatCurrency(despesa.value)}
                  </Text>
                  <Text style={styles.readOnlyNote}>
                    Calculado pelos itens de material vinculados
                  </Text>
                </View>
              ) : (
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={value}
                  onChangeText={setValue}
                />
              )}
            </View>

            {/* Data da Despesa */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>DATA DA DESPESA (DD/MM/AAAA) *</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                maxLength={10}
                value={expenseDate}
                onChangeText={(val) => setExpenseDate(formatDateBR(val))}
              />
            </View>

            {/* Descrição / Observações */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>DESCRIÇÃO / OBSERVAÇÕES</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Detalhes sobre a despesa..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                maxLength={1000}
              />
            </View>

            {/* Botões */}
            <View style={styles.buttonsContainer}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Salvar Alterações</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 24 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  closeIcon: {
    fontSize: 18,
    color: '#94A3B8',
    fontWeight: '700',
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  infoBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 16,
  },
  infoBoxTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  infoBoxTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  infoBoxSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1E293B',
  },
  textArea: {
    height: 80,
    paddingTop: 10,
  },
  readOnlyBox: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
  },
  readOnlyValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  readOnlyNote: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  saveButton: {
    flex: 2,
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
