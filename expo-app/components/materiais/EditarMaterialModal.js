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
import { validateRequired, validatePositiveNumber } from '../../src/utils/validation';

const UNIT_OPTIONS = [
  { value: 'UNIT', label: 'Unidade (un)' },
  { value: 'M2', label: 'Metro Quadrado (m²)' },
  { value: 'WEIGHT', label: 'Quilograma (kg)' },
];

export default function EditarMaterialModal({ visible, material, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unit: 'UNIT',
    unit_price: '',
    current_quantity: '',
  });

  useEffect(() => {
    if (material) {
      setFormData({
        name: material.name || '',
        description: material.description || '',
        unit: material.unit || 'UNIT',
        unit_price: material.unit_price !== undefined ? String(material.unit_price) : '',
        current_quantity: material.current_quantity !== undefined ? String(material.current_quantity) : '',
      });
    }
  }, [material, visible]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    const nameVal = validateRequired(formData.name, 'Nome do material');
    if (!nameVal.isValid) {
      Alert.alert('Atenção', nameVal.message);
      return;
    }

    let precoNum = 0;
    if (formData.unit_price) {
      const priceVal = validatePositiveNumber(formData.unit_price, 'Preço unitário');
      if (!priceVal.isValid) {
        Alert.alert('Atenção', priceVal.message);
        return;
      }
      precoNum = priceVal.parsed;
    }

    let qtdNum = 0;
    if (formData.current_quantity) {
      const qtyVal = validatePositiveNumber(formData.current_quantity, 'Quantidade em estoque');
      if (!qtyVal.isValid) {
        Alert.alert('Atenção', qtyVal.message);
        return;
      }
      qtdNum = Math.floor(qtyVal.parsed);
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      unit: formData.unit,
      unit_price: precoNum,
      current_quantity: qtdNum,
    };

    onSave(payload);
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
          <Text style={styles.title}>Editar Material</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <AppIcon name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Nome */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>NOME DO MATERIAL *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Cimento CP-II 50kg, Porcelanato 60x60"
              placeholderTextColor="#999"
              value={formData.name}
              onChangeText={(val) => handleInputChange('name', val)}
            />
          </View>

          {/* Unidade de Medida */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>UNIDADE DE MEDIDA *</Text>
            <View style={styles.unitButtons}>
              {UNIT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.unitButton,
                    formData.unit === opt.value && styles.unitButtonActive,
                  ]}
                  onPress={() => handleInputChange('unit', opt.value)}
                >
                  <Text
                    style={[
                      styles.unitButtonText,
                      formData.unit === opt.value && styles.unitButtonTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Preço Unitário */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>PREÇO UNITÁRIO (R$)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 34.90"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={formData.unit_price}
              onChangeText={(val) => handleInputChange('unit_price', val)}
            />
          </View>

          {/* Quantidade em Estoque */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>QUANTIDADE EM ESTOQUE</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 100"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={formData.current_quantity}
              onChangeText={(val) => handleInputChange('current_quantity', val)}
            />
          </View>

          {/* Descrição */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>DESCRIÇÃO / ESPECIFICAÇÃO</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Fabricante, dimensões, características técnicas..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(val) => handleInputChange('description', val)}
            />
          </View>

          {/* Botões */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Salvar Alterações</Text>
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
  unitButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  unitButton: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitButtonActive: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  unitButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
  },
  unitButtonTextActive: {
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
    fontWeight: '700',
    color: '#FFF',
  },
});
