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
  parseDateBRToISO,
  getTodayDateBR,
} from '../../src/utils/validation';

const EXPENSE_TYPES = [
  { value: 'MATERIAL', label: 'Material', icon: 'cube', desc: 'Consumo de insumos e produtos' },
  { value: 'SERVICE', label: 'Serviço', icon: 'construct', desc: 'Mão de obra e terceirizados' },
  { value: 'TRANSPORT', label: 'Transporte', icon: 'car', desc: 'Frete e deslocamentos' },
];

const getUnitLabel = (unit) => {
  switch (unit) {
    case 'M2':
      return 'm²';
    case 'WEIGHT':
      return 'kg';
    case 'UNIT':
    default:
      return 'un';
  }
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export default function CadastroDespesaModal({
  visible,
  tarefas = [],
  materiais = [],
  tarefaPreSelecionadaId = null,
  onClose,
  onSave,
}) {
  const [type, setType] = useState('MATERIAL');
  const [taskId, setTaskId] = useState(null);
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState(getTodayDateBR());
  const [manualValue, setManualValue] = useState('');

  // Estados específicos para MATERIAL
  const [materialId, setMaterialId] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [unitCost, setUnitCost] = useState('');

  // Controles de visibilidade dos seletores
  const [selectingTask, setSelectingTask] = useState(false);
  const [selectingMaterial, setSelectingMaterial] = useState(false);

  useEffect(() => {
    if (visible) {
      const defaultTaskId =
        tarefaPreSelecionadaId || (tarefas.length > 0 ? tarefas[0].id : null);

      setType('MATERIAL');
      setTaskId(defaultTaskId);
      setDescription('');
      setExpenseDate(getTodayDateBR());
      setManualValue('');

      const defaultMaterial = materiais.length > 0 ? materiais[0] : null;
      if (defaultMaterial) {
        setMaterialId(defaultMaterial.id);
        setQuantity('1');
        setUnitCost(String(defaultMaterial.unit_price || '0'));
      } else {
        setMaterialId(null);
        setQuantity('1');
        setUnitCost('');
      }

      setSelectingTask(false);
      setSelectingMaterial(false);
    }
  }, [visible, tarefaPreSelecionadaId, tarefas, materiais]);

  const selectedMaterial = materiais.find((m) => m.id === materialId);
  const selectedTask = tarefas.find((t) => t.id === taskId);

  const handleSelectMaterial = (mat) => {
    setMaterialId(mat.id);
    setUnitCost(String(mat.unit_price || '0'));
    setSelectingMaterial(false);
  };

  const calculatedTotal = () => {
    const qty = Number(quantity) || 0;
    const cost = Number(unitCost) || 0;
    return qty * cost;
  };

  const handleSave = () => {
    if (!taskId) {
      Alert.alert(
        'Atenção',
        'Selecione uma tarefa para vincular esta despesa. Conforme as regras do sistema, toda despesa deve pertencer a uma tarefa.'
      );
      return;
    }

    const dateVal = validateDateBR(expenseDate, { required: true, fieldName: 'Data da despesa' });
    if (!dateVal.isValid) {
      Alert.alert('Atenção', dateVal.message);
      return;
    }
    const finalDateISO = dateVal.iso || parseDateBRToISO(expenseDate);

    if (type === 'MATERIAL') {
      if (!materialId || !selectedMaterial) {
        Alert.alert('Atenção', 'Selecione o material a ser vinculado à despesa.');
        return;
      }

      const qty = Number(quantity);
      if (isNaN(qty) || qty <= 0) {
        Alert.alert('Atenção', 'Informe uma quantidade válida (mínimo 1).');
        return;
      }

      const availableStock = Number(selectedMaterial.current_quantity) || 0;
      if (qty > availableStock) {
        Alert.alert(
          'Estoque Insuficiente',
          `Não há estoque suficiente para "${selectedMaterial.name}". Disponível: ${availableStock} ${getUnitLabel(selectedMaterial.unit)}, Solicitado: ${qty}.`
        );
        return;
      }

      const cost = Number(unitCost);
      if (isNaN(cost) || cost < 0) {
        Alert.alert('Atenção', 'Informe um custo unitário válido.');
        return;
      }

      const totalValue = qty * cost;

      const payload = {
        task_id: Number(taskId),
        type: 'MATERIAL',
        description: description.trim() || null,
        expense_date: finalDateISO,
        value: totalValue,
        items: [
          {
            material_id: Number(materialId),
            quantity: Math.floor(qty),
            unit_cost: cost,
          },
        ],
      };

      onSave(payload);
      onClose();
    } else {
      // SERVICE ou TRANSPORT
      const parsedValue = Number(manualValue.replace(',', '.'));
      if (isNaN(parsedValue) || parsedValue <= 0) {
        Alert.alert(
          'Atenção',
          'O valor é obrigatório para despesas de Serviço e Transporte e deve ser maior que zero.'
        );
        return;
      }

      const payload = {
        task_id: Number(taskId),
        type: type,
        description: description.trim() || null,
        expense_date: finalDateISO,
        value: parsedValue,
        items: [],
      };

      onSave(payload);
      onClose();
    }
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
              <Text style={styles.modalTitle}>Nova Despesa</Text>
              <Text style={styles.modalSubtitle}>
                Aponte custos vinculados a tarefas e materiais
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
            {/* Tipo de Despesa */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>TIPO DE DESPESA *</Text>
              <View style={styles.typesRow}>
                {EXPENSE_TYPES.map((t) => {
                  const isSelected = type === t.value;
                  return (
                    <TouchableOpacity
                      key={t.value}
                      style={[styles.typeButton, isSelected && styles.typeButtonSelected]}
                      onPress={() => {
                        setType(t.value);
                        setSelectingMaterial(false);
                      }}
                    >
                      <AppIcon
                        name={t.icon}
                        size={16}
                        color={isSelected ? '#2C3E7F' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.typeButtonText,
                          isSelected && styles.typeButtonTextSelected,
                        ]}
                      >
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Tarefa Vinculada */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>TAREFA VINCULADA *</Text>
              {tarefas.length === 0 ? (
                <View style={styles.emptyNotice}>
                  <AppIcon name="alert-circle" size={18} color="#D97706" />
                  <Text style={styles.emptyNoticeText}>
                    Nenhuma tarefa cadastrada nesta obra. Cadastre uma tarefa primeiro para poder registrar despesas.
                  </Text>
                </View>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.selectorButton}
                    onPress={() => {
                      setSelectingTask(!selectingTask);
                      setSelectingMaterial(false);
                    }}
                  >
                    <View style={styles.selectorLabelRow}>
                      <AppIcon
                        name="checkmark-circle"
                        size={16}
                        color={selectedTask ? '#2C3E7F' : '#94A3B8'}
                      />
                      <Text style={styles.selectorButtonText} numberOfLines={1}>
                        {selectedTask
                          ? `${selectedTask.name} ${selectedTask.phase_name ? `(${selectedTask.phase_name})` : ''}`
                          : 'Selecione a tarefa da obra'}
                      </Text>
                    </View>
                    <AppIcon
                      name={selectingTask ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {selectingTask && (
                    <View style={styles.optionsList}>
                      {tarefas.map((t) => {
                        const isSelected = t.id === taskId;
                        return (
                          <TouchableOpacity
                            key={t.id}
                            style={[
                              styles.optionItem,
                              isSelected && styles.optionItemSelected,
                            ]}
                            onPress={() => {
                              setTaskId(t.id);
                              setSelectingTask(false);
                            }}
                          >
                            <Text
                              style={[
                                styles.optionTitle,
                                isSelected && styles.optionTitleSelected,
                              ]}
                            >
                              {t.name}
                            </Text>
                            {Boolean(t.phase_name) && (
                              <Text style={styles.optionSubtitle}>
                                Etapa: {t.phase_name}
                              </Text>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </>
              )}
            </View>

            {/* Se for MATERIAL: Seletor de Material e Quantidade */}
            {type === 'MATERIAL' && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>MATERIAL VINCULADO *</Text>
                  {materiais.length === 0 ? (
                    <View style={styles.emptyNotice}>
                      <AppIcon name="alert-circle" size={18} color="#D97706" />
                      <Text style={styles.emptyNoticeText}>
                        Nenhum material encontrado no estoque. Cadastre materiais na tela de Materiais para vinculá-los aqui.
                      </Text>
                    </View>
                  ) : (
                    <>
                      <TouchableOpacity
                        style={styles.selectorButton}
                        onPress={() => {
                          setSelectingMaterial(!selectingMaterial);
                          setSelectingTask(false);
                        }}
                      >
                        <View style={styles.selectedMaterialContent}>
                          <View style={styles.selectorLabelRow}>
                            <AppIcon
                              name="cube"
                              size={16}
                              color={selectedMaterial ? '#2C3E7F' : '#94A3B8'}
                            />
                            <Text style={styles.selectorButtonText} numberOfLines={1}>
                              {selectedMaterial
                                ? selectedMaterial.name
                                : 'Selecione o material'}
                            </Text>
                          </View>
                          {selectedMaterial && (
                            <Text style={styles.stockBadgeInline}>
                              Estoque: {selectedMaterial.current_quantity || 0} {getUnitLabel(selectedMaterial.unit)}
                            </Text>
                          )}
                        </View>
                        <AppIcon
                          name={selectingMaterial ? 'chevron-up' : 'chevron-down'}
                          size={16}
                          color="#64748B"
                        />
                      </TouchableOpacity>

                      {selectingMaterial && (
                        <View style={styles.optionsList}>
                          {materiais.map((m) => {
                            const isSelected = m.id === materialId;
                            const hasStock = (m.current_quantity || 0) > 0;
                            return (
                              <TouchableOpacity
                                key={m.id}
                                style={[
                                  styles.optionItem,
                                  isSelected && styles.optionItemSelected,
                                ]}
                                onPress={() => handleSelectMaterial(m)}
                              >
                                <View style={styles.materialOptionRow}>
                                  <View style={{ flex: 1 }}>
                                    <Text
                                      style={[
                                        styles.optionTitle,
                                        isSelected && styles.optionTitleSelected,
                                      ]}
                                    >
                                      {m.name}
                                    </Text>
                                    <Text style={styles.optionSubtitle}>
                                      Preço un.: {formatCurrency(m.unit_price)}
                                    </Text>
                                  </View>
                                  <View
                                    style={[
                                      styles.stockBadge,
                                      !hasStock && styles.stockBadgeEmpty,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.stockBadgeText,
                                        !hasStock && styles.stockBadgeTextEmpty,
                                      ]}
                                    >
                                      {hasStock
                                        ? `${m.current_quantity} ${getUnitLabel(m.unit)}`
                                        : 'Sem estoque'}
                                    </Text>
                                  </View>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      )}
                    </>
                  )}
                </View>

                {/* Quantidade e Custo Unitário */}
                <View style={styles.rowFields}>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>
                      QUANTIDADE ({selectedMaterial ? getUnitLabel(selectedMaterial.unit) : 'un'}) *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="1"
                      keyboardType="numeric"
                      value={quantity}
                      onChangeText={setQuantity}
                    />
                    {selectedMaterial && (
                      <Text style={styles.helperText}>
                        Máx. disponível: {selectedMaterial.current_quantity || 0}
                      </Text>
                    )}
                  </View>

                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>CUSTO UNIT. (R$) *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      value={unitCost}
                      onChangeText={setUnitCost}
                    />
                    <Text style={styles.helperText}>Preço de custo un.</Text>
                  </View>
                </View>

                {/* Card de Total Calculado */}
                <View style={styles.calculatedCard}>
                  <Text style={styles.calculatedLabel}>VALOR TOTAL DA DESPESA:</Text>
                  <Text style={styles.calculatedValue}>
                    {formatCurrency(calculatedTotal())}
                  </Text>
                  <Text style={styles.calculatedSub}>
                    Calculado automaticamente com base na quantidade e custo unitário
                  </Text>
                </View>
              </>
            )}

            {/* Se for SERVICE ou TRANSPORT: Valor Manual */}
            {type !== 'MATERIAL' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>VALOR TOTAL (R$) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 1500,00"
                  keyboardType="decimal-pad"
                  value={manualValue}
                  onChangeText={setManualValue}
                />
                <Text style={styles.helperText}>
                  Informe o valor total do {type === 'SERVICE' ? 'serviço' : 'transporte'}.
                </Text>
              </View>
            )}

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
              <Text style={styles.fieldLabel}>DESCRIÇÃO / OBSERVAÇÕES (OPCIONAL)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Ex: Compra de cimento para a concretagem dos pilares da fundação"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                maxLength={1000}
              />
            </View>

            {/* Botões de Ação */}
            <View style={styles.buttonsContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  tarefas.length === 0 && styles.saveButtonDisabled,
                ]}
                onPress={handleSave}
                disabled={tarefas.length === 0}
              >
                <Text style={styles.saveButtonText}>Cadastrar Despesa</Text>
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
    maxHeight: '92%',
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
  typesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  typeButtonSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#2C3E7F',
    borderWidth: 2,
  },
  typeIcon: {
    fontSize: 14,
  },
  typeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  typeButtonTextSelected: {
    color: '#2C3E7F',
    fontWeight: '700',
  },
  selectorButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorButtonText: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
    flex: 1,
  },
  selectedMaterialContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 8,
  },
  stockBadgeInline: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  selectorArrow: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 8,
  },
  optionsList: {
    marginTop: 6,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
    borderBottomColor: '#F1F5F9',
  },
  optionItemSelected: {
    backgroundColor: '#EEF2FF',
  },
  optionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },
  optionTitleSelected: {
    color: '#2C3E7F',
    fontWeight: '700',
  },
  optionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  materialOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  stockBadgeEmpty: {
    backgroundColor: '#FEE2E2',
  },
  stockBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  stockBadgeTextEmpty: {
    color: '#DC2626',
  },
  rowFields: {
    flexDirection: 'row',
    gap: 12,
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
  helperText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  emptyNotice: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyNoticeText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  selectorLabelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calculatedCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  calculatedLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
    letterSpacing: 0.5,
  },
  calculatedValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#14532D',
    marginVertical: 2,
  },
  calculatedSub: {
    fontSize: 11,
    color: '#15803D',
    textAlign: 'center',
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
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
});
