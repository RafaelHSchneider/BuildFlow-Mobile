import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  try {
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

const getTypeConfig = (type) => {
  switch (type) {
    case 'MATERIAL':
      return {
        label: 'Material',
        icon: 'cube',
        bg: '#ECFDF5',
        border: '#A7F3D0',
        text: '#065F46',
      };
    case 'SERVICE':
      return {
        label: 'Serviço',
        icon: 'construct',
        bg: '#EEF2FF',
        border: '#C7D2FE',
        text: '#4338CA',
      };
    case 'TRANSPORT':
      return {
        label: 'Transporte',
        icon: 'car',
        bg: '#FFFBEB',
        border: '#FDE68A',
        text: '#92400E',
      };
    default:
      return {
        label: type || 'Despesa',
        icon: 'cash',
        bg: '#F1F5F9',
        border: '#CBD5E1',
        text: '#334155',
      };
  }
};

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

export default function DespesaCard({ despesa, onEdit, onDelete }) {
  const typeConfig = getTypeConfig(despesa.type);
  const dataFormatada = formatDate(despesa.expense_date);
  const isMaterial = despesa.type === 'MATERIAL';

  const itemPrincipal = despesa.items?.[0] || (despesa.material_id ? {
    material_name: despesa.material_name,
    material_unit: despesa.material_unit,
    quantity: despesa.quantity,
    unit_cost: despesa.unit_cost,
  } : null);

  const isPendingSync = despesa._sync_status && despesa._sync_status !== 'synced';

  return (
    <View style={styles.card}>
      {/* Header do Card */}
      <View style={styles.header}>
        <View style={styles.typeAndDate}>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: typeConfig.bg, borderColor: typeConfig.border },
            ]}
          >
            <AppIcon name={typeConfig.icon} size={14} color={typeConfig.text} />
            <Text style={[styles.typeText, { color: typeConfig.text }]}>
              {typeConfig.label}
            </Text>
          </View>

          {dataFormatada && (
            <View style={styles.dateBadge}>
              <AppIcon name="calendar" size={13} color="#64748B" />
              <Text style={styles.dateText}>{dataFormatada}</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onEdit(despesa)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppIcon name="edit" size={16} color="#64748B" />
            </TouchableOpacity>
          )}

          {onDelete && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onDelete(despesa)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppIcon name="delete" size={16} color="#DC2626" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Valor em destaque */}
      <View style={styles.valueRow}>
        <Text style={styles.valueText}>{formatCurrency(despesa.value)}</Text>
      </View>

      {/* Descrição se houver */}
      {Boolean(despesa.description) && (
        <Text style={styles.descriptionText} numberOfLines={2}>
          {despesa.description}
        </Text>
      )}

      {/* Detalhe do Material Vinculado */}
      {isMaterial && itemPrincipal?.material_name && (
        <View style={styles.materialBox}>
          <View style={styles.materialHeader}>
            <AppIcon name="cube" size={14} color="#059669" />
            <Text style={styles.materialNome} numberOfLines={1}>
              {itemPrincipal.material_name}
            </Text>
          </View>

          <View style={styles.materialGrid}>
            <View style={styles.materialMetric}>
              <Text style={styles.metricLabel}>QUANTIDADE</Text>
              <Text style={styles.metricVal}>
                {itemPrincipal.quantity} {getUnitLabel(itemPrincipal.material_unit)}
              </Text>
            </View>

            <View style={styles.materialMetric}>
              <Text style={styles.metricLabel}>CUSTO UNITÁRIO</Text>
              <Text style={styles.metricVal}>
                {formatCurrency(itemPrincipal.unit_cost)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Tarefa e Etapa Vinculadas */}
      <View style={styles.footerRow}>
        <View style={styles.taskTag}>
          <AppIcon name="checkmark-circle" size={12} color="#64748B" />
          <Text style={styles.taskTagText} numberOfLines={1}>
            {despesa.task_name ? despesa.task_name : `Tarefa #${despesa.task_id}`}
            {despesa.phase_name ? ` (${despesa.phase_name})` : ''}
          </Text>
        </View>

        {isPendingSync && (
          <View style={styles.pendingBadge}>
            <AppIcon name="time" size={11} color="#B45309" />
            <Text style={styles.pendingBadgeText}>Pendente de envio</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeAndDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  typeIcon: {
    fontSize: 12,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
  },
  actionIcon: {
    fontSize: 14,
  },
  valueRow: {
    marginBottom: 6,
  },
  valueText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  descriptionText: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 10,
    lineHeight: 18,
  },
  materialBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  materialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  materialIcon: {
    fontSize: 14,
  },
  materialNome: {
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
    flex: 1,
  },
  materialGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  materialMetric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 9,
    color: '#15803D',
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14532D',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    marginTop: 2,
    gap: 8,
  },
  taskTag: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  taskTagText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pendingBadgeText: {
    fontSize: 10,
    color: '#B45309',
    fontWeight: '700',
  },
});
