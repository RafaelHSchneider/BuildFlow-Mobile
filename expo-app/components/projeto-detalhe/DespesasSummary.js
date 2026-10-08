import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AppIcon from '../common/AppIcon';

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export default function DespesasSummary({
  despesas = [],
  filtroTipo = 'todos',
  onFiltroChange,
}) {
  const totalGeral = despesas.reduce((acc, d) => acc + (Number(d.value) || 0), 0);

  const despesasMaterial = despesas.filter((d) => d.type === 'MATERIAL');
  const despesasServico = despesas.filter((d) => d.type === 'SERVICE');
  const despesasTransporte = despesas.filter((d) => d.type === 'TRANSPORT');

  const totalMaterial = despesasMaterial.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
  const totalServico = despesasServico.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
  const totalTransporte = despesasTransporte.reduce((acc, d) => acc + (Number(d.value) || 0), 0);

  const filtros = [
    { id: 'todos', label: 'Todas', icon: null, count: despesas.length },
    { id: 'MATERIAL', label: 'Materiais', icon: 'cube', count: despesasMaterial.length },
    { id: 'SERVICE', label: 'Serviços', icon: 'construct', count: despesasServico.length },
    { id: 'TRANSPORT', label: 'Transporte', icon: 'car', count: despesasTransporte.length },
  ];

  return (
    <View style={styles.container}>
      {/* Card Principal: Total Gasto */}
      <View style={styles.cardTotal}>
        <Text style={styles.labelTotal}>TOTAL DE DESPESAS DA OBRA</Text>
        <Text style={styles.valorTotal}>{formatCurrency(totalGeral)}</Text>
        <Text style={styles.subtotalText}>
          {despesas.length} {despesas.length === 1 ? 'registro de custo' : 'registros de custos'}
        </Text>
      </View>

      {/* Grid de Totais por Categoria */}
      <View style={styles.gridCategorias}>
        <View style={[styles.categoriaItem, styles.catMaterialBorder]}>
          <AppIcon name="cube" size={18} color="#059669" style={styles.categoriaIcon} />
          <Text style={styles.categoriaLabel}>Materiais</Text>
          <Text style={styles.categoriaValor}>{formatCurrency(totalMaterial)}</Text>
          <Text style={styles.categoriaQtd}>{despesasMaterial.length} itens</Text>
        </View>

        <View style={[styles.categoriaItem, styles.catServicoBorder]}>
          <AppIcon name="construct" size={18} color="#6366F1" style={styles.categoriaIcon} />
          <Text style={styles.categoriaLabel}>Serviços</Text>
          <Text style={styles.categoriaValor}>{formatCurrency(totalServico)}</Text>
          <Text style={styles.categoriaQtd}>{despesasServico.length} itens</Text>
        </View>

        <View style={[styles.categoriaItem, styles.catTransporteBorder]}>
          <AppIcon name="car" size={18} color="#D97706" style={styles.categoriaIcon} />
          <Text style={styles.categoriaLabel}>Transporte</Text>
          <Text style={styles.categoriaValor}>{formatCurrency(totalTransporte)}</Text>
          <Text style={styles.categoriaQtd}>{despesasTransporte.length} itens</Text>
        </View>
      </View>

      {/* Filtros por Categoria */}
      <View style={styles.filtrosRow}>
        {filtros.map((f) => {
          const isAtivo = filtroTipo === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              style={[styles.filtroChip, isAtivo && styles.filtroChipAtivo]}
              onPress={() => onFiltroChange && onFiltroChange(f.id)}
            >
              {f.icon && (
                <AppIcon
                  name={f.icon}
                  size={12}
                  color={isAtivo ? '#FFF' : '#64748B'}
                />
              )}
              <Text style={[styles.filtroLabel, isAtivo && styles.filtroLabelAtivo]}>
                {f.label} ({f.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
  },
  cardTotal: {
    backgroundColor: '#2C3E7F',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#2C3E7F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  labelTotal: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  valorTotal: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 2,
  },
  subtotalText: {
    fontSize: 12,
    color: '#93C5FD',
    fontWeight: '500',
  },
  gridCategorias: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  categoriaItem: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopWidth: 3,
  },
  catMaterialBorder: {
    borderTopColor: '#059669',
  },
  catServicoBorder: {
    borderTopColor: '#6366F1',
  },
  catTransporteBorder: {
    borderTopColor: '#D97706',
  },
  categoriaIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  categoriaLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 2,
  },
  categoriaValor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  categoriaQtd: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  filtrosRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  filtroChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filtroChipAtivo: {
    backgroundColor: '#2C3E7F',
    borderColor: '#2C3E7F',
  },
  filtroLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  filtroLabelAtivo: {
    color: '#FFF',
  },
});
