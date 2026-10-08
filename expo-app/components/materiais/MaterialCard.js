import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

const getUnitInfo = (unit) => {
  switch (unit) {
    case 'M2':
      return { label: 'M²', name: 'Metro Quadrado (m²)', color: '#0284C7' };
    case 'WEIGHT':
      return { label: 'KG', name: 'Quilograma (kg)', color: '#D97706' };
    case 'UNIT':
    default:
      return { label: 'UN', name: 'Unidade', color: '#2C3E7F' };
  }
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export default function MaterialCard({ material, onEdit, onDelete }) {
  const unitInfo = getUnitInfo(material.unit);

  return (
    <View style={styles.card}>
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: unitInfo.color }]}>
          <Text style={styles.avatarText}>{unitInfo.label}</Text>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.nome} numberOfLines={1}>{material.name}</Text>
        <Text style={styles.descricao} numberOfLines={1}>
          {material.description || unitInfo.name}
        </Text>

        <View style={styles.detailsRow}>
          <View style={styles.badgeEstoque}>
            <Text style={styles.badgeEstoqueText}>
              Estoque: {material.current_quantity || 0} {unitInfo.label}
            </Text>
          </View>
          <Text style={styles.precoText}>
            {formatCurrency(material.unit_price)}
          </Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onEdit(material)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <AppIcon name="edit" size={16} color="#64748B" />
        </TouchableOpacity>

        {onDelete && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onDelete(material)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppIcon name="delete" size={16} color="#DC2626" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  avatarSection: {
    marginRight: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFF',
  },
  infoSection: {
    flex: 1,
  },
  nome: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 2,
  },
  descricao: {
    fontSize: 11,
    color: '#888',
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeEstoque: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeEstoqueText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  precoText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  actionsSection: {
    flexDirection: 'row',
    gap: 4,
    marginLeft: 8,
  },
  actionButton: {
    padding: 6,
  },
  actionIcon: {
    fontSize: 16,
  },
});
