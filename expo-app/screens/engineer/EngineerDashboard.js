import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useAuth, useSync } from '../../src/hooks';
import {
  projectRepository,
  taskRepository,
  expenseRepository,
} from '../../src/database/repositories';
import AppIcon from '../../components/common/AppIcon';

export default function EngineerDashboard({ onMenuPress, onNavigate, onProjetoPress }) {
  const { user } = useAuth();
  const { syncNow, isSyncing } = useSync();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [obras, setObras] = useState([]);
  const [tarefasPendentes, setTarefasPendentes] = useState([]);
  const [totalDespesas, setTotalDespesas] = useState(0);

  const carregarDadosEngenheiro = useCallback(async () => {
    try {
      const userId = user?.id;
      // Busca obras atribuídas ao engenheiro
      const userProjects = await projectRepository.getAll(userId);
      setObras(userProjects || []);

      if (userId) {
        // Busca tarefas atribuídas às obras do engenheiro
        const tasks = await taskRepository.getTasksForUser(userId);
        const pendentes = (tasks || []).filter((t) => !t.completion_date);
        setTarefasPendentes(pendentes.slice(0, 5));

        // Busca despesas lançadas nas obras do engenheiro
        const expenses = await expenseRepository.getExpensesForUser(userId);
        const soma = (expenses || []).reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
        setTotalDespesas(soma);
      }
    } catch (err) {
      console.error('[EngineerDashboard] Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    carregarDadosEngenheiro();
  }, [carregarDadosEngenheiro]);

  useEffect(() => {
    if (!isSyncing) {
      carregarDadosEngenheiro();
    }
  }, [isSyncing, carregarDadosEngenheiro]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarDadosEngenheiro();
    } finally {
      setRefreshing(false);
    }
  };

  const formatCurrency = (val) => {
    return Number(val || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'IN_PROGRESS':
      case 'em_andamento':
        return { label: 'Em Andamento', bg: '#EFF6FF', text: '#2563EB' };
      case 'COMPLETED':
      case 'concluido':
        return { label: 'Concluída', bg: '#F0FDF4', text: '#16A34A' };
      case 'PENDING':
      case 'pendente':
      default:
        return { label: 'Pendente', bg: '#FEF3C7', text: '#D97706' };
    }
  };

  const obrasEmAndamento = obras.filter(
    (o) => o.status === 'IN_PROGRESS' || o.status === 'em_andamento'
  ).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando painel do engenheiro...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#2C3E7F']}
          tintColor="#2C3E7F"
        />
      }
    >
      {/* Header do Engenheiro */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
            <AppIcon name="menu" size={24} color="#2C3E7F" />
          </TouchableOpacity>
          <View style={styles.roleTag}>
            <AppIcon name="construct" size={14} color="#2563EB" />
            <Text style={styles.roleTagText}>MÓDULO ENGENHEIRO</Text>
          </View>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'E').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.greetingText}>Eng. {user?.name || 'Responsável'}</Text>
            <View style={styles.creaBadge}>
              <Text style={styles.creaText}>
                CREA: {user?.crea || 'Não informado'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Grid de Métricas Principais */}
      <View style={styles.kpiContainer}>
        <View style={styles.kpiRow}>
          <TouchableOpacity
            style={[styles.kpiCard, { borderLeftColor: '#2C3E7F' }]}
            onPress={() => onNavigate('EngineerObras')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Minhas Obras</Text>
              <AppIcon name="obras" size={20} color="#2C3E7F" />
            </View>
            <Text style={styles.kpiValue}>{obras.length}</Text>
            <Text style={styles.kpiSubtext}>
              {obrasEmAndamento} em andamento
            </Text>
          </TouchableOpacity>

          <View style={[styles.kpiCard, { borderLeftColor: '#D97706' }]}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Tarefas Pendentes</Text>
              <AppIcon name="tarefas" size={20} color="#D97706" />
            </View>
            <Text style={styles.kpiValue}>{tarefasPendentes.length}</Text>
            <Text style={styles.kpiSubtext}>Em acompanhamento</Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { borderLeftColor: '#16A34A' }]}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Custos Apontados</Text>
              <AppIcon name="despesas" size={20} color="#16A34A" />
            </View>
            <Text style={[styles.kpiValue, { fontSize: 18 }]}>
              {formatCurrency(totalDespesas)}
            </Text>
            <Text style={styles.kpiSubtext}>Total de despesas nas obras</Text>
          </View>

          <TouchableOpacity
            style={[styles.kpiCard, { borderLeftColor: '#0284C7' }]}
            onPress={() => onNavigate('EngineerMateriais')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Tabela de Insumos</Text>
              <AppIcon name="materiais" size={20} color="#0284C7" />
            </View>
            <Text style={[styles.kpiValue, { fontSize: 16, color: '#0284C7' }]}>
              Consultar
            </Text>
            <Text style={styles.kpiSubtext}>Preços padronizados</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Ações Rápidas de Campo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => onNavigate('EngineerObras')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#EEF2FF' }]}>
              <AppIcon name="obras" size={22} color="#4F46E5" />
            </View>
            <Text style={styles.actionTitle}>Minhas Obras</Text>
            <Text style={styles.actionDesc}>Diário de obra e etapas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => onNavigate('EngineerMateriais')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#F0FDF4' }]}>
              <AppIcon name="cube" size={22} color="#16A34A" />
            </View>
            <Text style={styles.actionTitle}>Catálogo Insumos</Text>
            <Text style={styles.actionDesc}>Preços de referência</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => onNavigate('EngineerClientes')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#FEF3C7' }]}>
              <AppIcon name="clientes" size={22} color="#D97706" />
            </View>
            <Text style={styles.actionTitle}>Clientes</Text>
            <Text style={styles.actionDesc}>Contatos de obra</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => onNavigate('EngineerPerfil')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#F3E8FF' }]}>
              <AppIcon name="perfil" size={22} color="#9333EA" />
            </View>
            <Text style={styles.actionTitle}>Meu Perfil</Text>
            <Text style={styles.actionDesc}>CREA e credenciais</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Obras sob Responsabilidade */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Minhas Obras Atribuídas</Text>
          <TouchableOpacity onPress={() => onNavigate('EngineerObras')}>
            <Text style={styles.verTodasText}>Ver todas ({obras.length})</Text>
          </TouchableOpacity>
        </View>

        {obras.length === 0 ? (
          <View style={styles.emptyCard}>
            <AppIcon name="alert" size={32} color="#94A3B8" />
            <Text style={styles.emptyCardTitle}>Nenhuma obra atribuída</Text>
            <Text style={styles.emptyCardSub}>
              Obras vinculadas ao seu CREA pela administração serão exibidas aqui.
            </Text>
          </View>
        ) : (
          obras.slice(0, 3).map((obra) => {
            const badge = getStatusBadge(obra.status);
            return (
              <TouchableOpacity
                key={obra.id}
                style={styles.obraItem}
                onPress={() => onProjetoPress(obra)}
                activeOpacity={0.8}
              >
                <View style={styles.obraItemHeader}>
                  <Text style={styles.obraItemNome} numberOfLines={1}>
                    {obra.name}
                  </Text>
                  <View style={[styles.badgeStatus, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeStatusText, { color: badge.text }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.obraItemDetailRow}>
                  <AppIcon name="clientes" size={14} color="#64748B" />
                  <Text style={styles.obraItemDetailText} numberOfLines={1}>
                    {obra.customer?.name || 'Cliente não associado'}
                  </Text>
                </View>

                {obra.city ? (
                  <View style={styles.obraItemDetailRow}>
                    <AppIcon name="location" size={14} color="#64748B" />
                    <Text style={styles.obraItemDetailText} numberOfLines={1}>
                      {obra.city} {obra.address ? `• ${obra.address}` : ''}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.obraItemFooter}>
                  <Text style={styles.obraFooterAction}>
                    Gerenciar Diário de Obra →
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Próximas Tarefas de Campo */}
      {tarefasPendentes.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tarefas Prioritárias</Text>
          {tarefasPendentes.map((t) => (
            <View key={t.id} style={styles.tarefaItem}>
              <View style={styles.tarefaCheckCircle}>
                <AppIcon name="pendente" size={14} color="#D97706" />
              </View>
              <View style={styles.tarefaContent}>
                <Text style={styles.tarefaNome}>{t.name}</Text>
                <Text style={styles.tarefaObraNome}>
                  {t.project_name || 'Obra'} • {t.phase_name || 'Etapa'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  header: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  menuButton: {
    padding: 6,
    marginLeft: -6,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  roleTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2C3E7F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  greetingText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  creaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  creaText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  kpiContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  kpiLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  kpiSubtext: {
    fontSize: 11,
    color: '#94A3B8',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
  },
  verTodasText: {
    fontSize: 13,
    color: '#2C3E7F',
    fontWeight: '600',
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  actionDesc: {
    fontSize: 11,
    color: '#64748B',
  },
  obraItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  obraItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  obraItemNome: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
    marginRight: 8,
  },
  badgeStatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  obraItemDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  obraItemDetailText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  obraItemFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  obraFooterAction: {
    fontSize: 13,
    color: '#2C3E7F',
    fontWeight: '600',
    textAlign: 'right',
  },
  emptyCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
    marginBottom: 4,
  },
  emptyCardSub: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
  },
  tarefaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  tarefaCheckCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tarefaContent: {
    flex: 1,
  },
  tarefaNome: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  tarefaObraNome: {
    fontSize: 11,
    color: '#64748B',
  },
});
