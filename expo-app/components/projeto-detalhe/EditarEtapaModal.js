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
  formatISOToDateBR,
  parseDateBRToISO,
} from '../../src/utils/validation';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pendente' },
  { value: 'IN_PROGRESS', label: 'Em Andamento' },
  { value: 'COMPLETED', label: 'Concluída' },
];

export default function EditarEtapaModal({ visible, etapa, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'PENDING',
    start_date: '',
    completion_date: '',
  });

  useEffect(() => {
    if (etapa) {
      // Normaliza status caso venha em minúsculas
      let normalizedStatus = 'PENDING';
      const s = (etapa.status || '').toUpperCase();
      if (s === 'COMPLETED' || s === 'CONCLUIDA' || s === 'CONCLUÍDA') {
        normalizedStatus = 'COMPLETED';
      } else if (s === 'IN_PROGRESS' || s === 'EM_ANDAMENTO') {
        normalizedStatus = 'IN_PROGRESS';
      }

      setFormData({
        name: etapa.name || etapa.nome || '',
        description: etapa.description || etapa.descricao || '',
        status: normalizedStatus,
        start_date: formatISOToDateBR(etapa.start_date),
        completion_date: formatISOToDateBR(etapa.completion_date),
      });
    }
  }, [etapa, visible]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleClose = () => {
    onClose();
  };

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Nome da etapa');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    let startISO = null;
    if (formData.start_date) {
      const startVal = validateDateBR(formData.start_date, { required: false, fieldName: 'Data de início' });
      if (!startVal.isValid) {
        Alert.alert('Atenção', startVal.message);
        return;
      }
      startISO = startVal.iso || parseDateBRToISO(formData.start_date);
    }

    let compISO = null;
    if (formData.completion_date) {
      const compVal = validateDateBR(formData.completion_date, { required: false, fieldName: 'Previsão / conclusão' });
      if (!compVal.isValid) {
        Alert.alert('Atenção', compVal.message);
        return;
      }
      compISO = compVal.iso || parseDateBRToISO(formData.completion_date);
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      status: formData.status,
      start_date: startISO,
      completion_date: compISO,
    };

    onSave(etapa.id, payload);
  };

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
          <Text style={styles.title}>Editar Etapa</Text>
          <TouchableOpacity
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <AppIcon name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Nome da Etapa */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>NOME DA ETAPA *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Fundação, Alvenaria, Acabamentos"
              placeholderTextColor="#999"
              value={formData.name}
              onChangeText={(val) => handleInputChange('name', val)}
            />
          </View>

          {/* Status */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>STATUS</Text>
            <View style={styles.statusButtonsContainer}>
              {STATUS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.statusButton,
                    formData.status === opt.value && styles.statusButtonActive,
                  ]}
                  onPress={() => handleInputChange('status', opt.value)}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === opt.value && styles.statusButtonTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Datas */}
          <View style={styles.row}>
            <View style={[styles.fieldContainer, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>DATA DE INÍCIO (DD/MM/AAAA)</Text>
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
              <Text style={styles.label}>PREVISÃO / CONCLUSÃO</Text>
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
          </View>

          {/* Descrição */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>DESCRIÇÃO / OBSERVAÇÕES</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descreva o escopo e detalhes desta etapa..."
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
              <Text style={styles.saveButtonText}>Salvar Alterações</Text>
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
