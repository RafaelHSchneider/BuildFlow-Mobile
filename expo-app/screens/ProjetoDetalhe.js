import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  projectRepository,
  phaseRepository,
  taskRepository,
} from '../src/database/repositories';
import { useSync } from '../src/hooks';
import { PROJETO_DETALHE_MOCK_DATA } from '../constants/mockData';

import ProjetoDetalheHeader from '../components/projeto-detalhe/ProjetoDetalheHeader';
import ProjetoInfo from '../components/projeto-detalhe/ProjetoInfo';
import ProgressoGlobal from '../components/projeto-detalhe/ProgressoGlobal';
import AcaoButton from '../components/projeto-detalhe/AcaoButton';
import AbaTabs from '../components/projeto-detalhe/AbaTabs';
import EtapaCard from '../components/projeto-detalhe/EtapaCard';
import NovaEtapaButton from '../components/projeto-detalhe/NovaEtapaButton';
import CadastroEtapaModal from '../components/projeto-detalhe/CadastroEtapaModal';
import EditarEtapaModal from '../components/projeto-detalhe/EditarEtapaModal';
import FiltroEtapas from '../components/projeto-detalhe/FiltroEtapas';
import HeaderEtapa from '../components/projeto-detalhe/HeaderEtapa';
import TarefaCard from '../components/projeto-detalhe/TarefaCard';
import NovaTarefaButton from '../components/projeto-detalhe/NovaTarefaButton';
import CadastroTarefaModal from '../components/projeto-detalhe/CadastroTarefaModal';
import EditarTarefaModal from '../components/projeto-detalhe/EditarTarefaModal';

export default function ProjetoDetalhe({ onBackPress, projeto: projetoProp }) {
  const [activeTab, setActiveTab] = useState('etapas');
  const [projeto, setProjeto] = useState(projetoProp || PROJETO_DETALHE_MOCK_DATA);
  const [etapas, setEtapas] = useState([]);
  const [tarefas, setTarefas] = useState([]);
  const [filtroEtapa, setFiltroEtapa] = useState('todas');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Estados dos Modais de Etapa
  const [modalNovaEtapaVisible, setModalNovaEtapaVisible] = useState(false);
  const [modalEditarEtapaVisible, setModalEditarEtapaVisible] = useState(false);
  const [etapaSelecionada, setEtapaSelecionada] = useState(null);

  // Estados dos Modais de Tarefa
  const [modalNovaTarefaVisible, setModalNovaTarefaVisible] = useState(false);
  const [modalEditarTarefaVisible, setModalEditarTarefaVisible] = useState(false);
  const [tarefaSelecionada, setTarefaSelecionada] = useState(null);

  const { syncNow, isSyncing } = useSync();

  // Carrega projeto, etapas e tarefas do SQLite local
  const carregarDados = useCallback(async () => {
    try {
      let targetProjectId = projetoProp?.id;

      if (!targetProjectId) {
        const allProjects = await projectRepository.getAll();
        if (allProjects && allProjects.length > 0) {
          targetProjectId = allProjects[0].id;
        }
      }

      if (targetProjectId) {
        const [projDb, phasesDb, tasksDb] = await Promise.all([
          projectRepository.getById(targetProjectId),
          phaseRepository.getByProject(targetProjectId),
          taskRepository.getByProject(targetProjectId),
        ]);

        if (projDb) {
          setProjeto(projDb);
        }
        setEtapas(phasesDb || []);
        setTarefas(tasksDb || []);
      } else {
        // Fallback para mock data se nenhum projeto estiver no SQLite
        setProjeto(PROJETO_DETALHE_MOCK_DATA);
        setEtapas(PROJETO_DETALHE_MOCK_DATA.etapas || []);
        setTarefas(PROJETO_DETALHE_MOCK_DATA.tarefas || []);
      }
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao carregar dados do SQLite:', err);
    } finally {
      setLoading(false);
    }
  }, [projetoProp]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  useEffect(() => {
    if (!isSyncing) {
      carregarDados();
    }
  }, [isSyncing, carregarDados]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await syncNow();
      await carregarDados();
    } finally {
      setRefreshing(false);
    }
  };

  // Métricas dinâmicas para cada etapa
  const etapasComMetricas = useMemo(() => {
    return etapas.map((etapa, idx) => {
      const tarefasDestaEtapa = tarefas.filter(
        (t) => t.phase_id === etapa.id || t.etapaId === etapa.id
      );
      const tarefasConcluidas = tarefasDestaEtapa.filter(
        (t) => Boolean(t.completion_date) || t.status === 'concluida' || t.status === 'COMPLETED'
      ).length;
      const tarefasTotal = tarefasDestaEtapa.length;
      const progresso =
        tarefasTotal > 0
          ? Math.round((tarefasConcluidas / tarefasTotal) * 100)
          : etapa.status === 'COMPLETED' || etapa.status === 'concluida'
            ? 100
            : 0;

      return {
        ...etapa,
        numero: etapa.numero || String(idx + 1).padStart(2, '0'),
        tarefasTotal,
        tarefasConcluidas,
        progresso,
      };
    });
  }, [etapas, tarefas]);

  // Contadores globais de tarefas
  const totalTarefasGeral = tarefas.length;
  const totalTarefasConcluidasGeral = useMemo(() => {
    return tarefas.filter(
      (t) => Boolean(t.completion_date) || t.status === 'concluida' || t.status === 'COMPLETED'
    ).length;
  }, [tarefas]);

  // ==========================================
  // HANDLERS DE ETAPAS (Criação, Edição, Exclusão)
  // ==========================================
  const handleNovaEtapaPress = () => {
    setModalNovaEtapaVisible(true);
  };

  const handleSalvarNovaEtapa = async (formData) => {
    try {
      await phaseRepository.create({
        ...formData,
        project_id: projeto.id,
      });
      await carregarDados();
      setModalNovaEtapaVisible(false);
      Alert.alert('Sucesso', `Etapa "${formData.name}" criada com sucesso!`);
      syncNow();
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao criar etapa:', err);
      Alert.alert('Erro', 'Falha ao criar etapa: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleEditarEtapaPress = (etapa) => {
    setEtapaSelecionada(etapa);
    setModalEditarEtapaVisible(true);
  };

  const handleSalvarEditarEtapa = async (id, formData) => {
    try {
      await phaseRepository.update(id, formData);
      await carregarDados();
      setModalEditarEtapaVisible(false);
      setEtapaSelecionada(null);
      Alert.alert('Sucesso', 'Etapa atualizada com sucesso!');
      syncNow();
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao atualizar etapa:', err);
      Alert.alert('Erro', 'Falha ao atualizar etapa: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleExcluirEtapaPress = (etapa) => {
    const nome = etapa.name || etapa.nome;
    Alert.alert(
      'Excluir Etapa',
      `Tem certeza que deseja excluir a etapa "${nome}"? As tarefas vinculadas a ela também serão removidas.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await phaseRepository.delete(etapa.id);
              await carregarDados();
              Alert.alert('Sucesso', `Etapa "${nome}" removida com sucesso!`);
              syncNow();
            } catch (err) {
              console.error('[ProjetoDetalhe] Erro ao excluir etapa:', err);
              Alert.alert('Erro', 'Falha ao remover etapa: ' + (err.message || 'Erro desconhecido'));
            }
          },
        },
      ]
    );
  };

  const handleVerTarefasDaEtapa = (etapa) => {
    setFiltroEtapa(etapa.id);
    setActiveTab('tarefas');
  };

  // ==========================================
  // HANDLERS DE TAREFAS (Criação, Edição, Exclusão, Toggle)
  // ==========================================
  const handleNovaTarefaPress = () => {
    if (etapas.length === 0) {
      Alert.alert(
        'Atenção',
        'Você precisa cadastrar pelo menos uma etapa na obra antes de criar tarefas.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Criar Etapa Agora',
            onPress: () => {
              setActiveTab('etapas');
              setModalNovaEtapaVisible(true);
            },
          },
        ]
      );
      return;
    }
    setModalNovaTarefaVisible(true);
  };

  const handleSalvarNovaTarefa = async (formData) => {
    try {
      await taskRepository.create(formData);
      await carregarDados();
      setModalNovaTarefaVisible(false);
      Alert.alert('Sucesso', `Tarefa "${formData.name}" criada com sucesso!`);
      syncNow();
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao criar tarefa:', err);
      Alert.alert('Erro', 'Falha ao criar tarefa: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleEditarTarefaPress = (tarefa) => {
    setTarefaSelecionada(tarefa);
    setModalEditarTarefaVisible(true);
  };

  const handleSalvarEditarTarefa = async (id, formData) => {
    try {
      await taskRepository.update(id, formData);
      await carregarDados();
      setModalEditarTarefaVisible(false);
      setTarefaSelecionada(null);
      Alert.alert('Sucesso', 'Tarefa atualizada com sucesso!');
      syncNow();
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao atualizar tarefa:', err);
      Alert.alert('Erro', 'Falha ao atualizar tarefa: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const handleExcluirTarefaPress = (tarefa) => {
    const nome = tarefa.name || tarefa.titulo;
    Alert.alert(
      'Excluir Tarefa',
      `Tem certeza que deseja remover a tarefa "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await taskRepository.delete(tarefa.id);
              await carregarDados();
              Alert.alert('Sucesso', 'Tarefa removida com sucesso!');
              syncNow();
            } catch (err) {
              console.error('[ProjetoDetalhe] Erro ao excluir tarefa:', err);
              Alert.alert('Erro', 'Falha ao remover tarefa: ' + (err.message || 'Erro desconhecido'));
            }
          },
        },
      ]
    );
  };

  const handleToggleStatusTarefa = async (tarefa) => {
    try {
      const isDone = Boolean(tarefa.completion_date) || tarefa.status === 'concluida';
      const today = new Date().toISOString().split('T')[0];
      const newCompletionDate = isDone ? null : today;

      await taskRepository.update(tarefa.id, {
        completion_date: newCompletionDate,
      });

      await carregarDados();
      syncNow();
    } catch (err) {
      console.error('[ProjetoDetalhe] Erro ao alterar status da tarefa:', err);
      Alert.alert('Erro', 'Falha ao alterar status da tarefa: ' + (err.message || 'Erro desconhecido'));
    }
  };

  // Filtragem e agrupamento de tarefas
  const tarefasFiltradas = useMemo(() => {
    if (filtroEtapa === 'todas') {
      return tarefas;
    }
    return tarefas.filter(
      (t) => t.phase_id === filtroEtapa || t.etapaId === filtroEtapa
    );
  }, [tarefas, filtroEtapa]);

  const tarefasAgrupadasPorEtapa = useMemo(() => {
    const grouped = {};

    tarefasFiltradas.forEach((tarefa) => {
      const etapaId = tarefa.phase_id || tarefa.etapaId;
      if (!grouped[etapaId]) {
        const etapaObj = etapasComMetricas.find((e) => e.id === etapaId) || {
          id: etapaId,
          name: tarefa.phase_name || tarefa.etapaNome || 'Etapa',
          tarefasConcluidas: 0,
          tarefasTotal: 0,
        };

        grouped[etapaId] = {
          etapa: etapaObj,
          tarefas: [],
        };
      }
      grouped[etapaId].tarefas.push(tarefa);
    });

    return Object.values(grouped);
  }, [tarefasFiltradas, etapasComMetricas]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C3E7F" />
        <Text style={styles.loadingText}>Carregando dados da obra...</Text>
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
      <ProjetoDetalheHeader onBackPress={onBackPress} projeto={projeto} />
      <ProjetoInfo projeto={projeto} />
      <ProgressoGlobal
        projeto={projeto}
        totalTarefas={totalTarefasGeral}
        tarefasConcluidas={totalTarefasConcluidasGeral}
      />
      <AcaoButton onPress={() => console.log('Concluir projeto pressionado')} />
      <AbaTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={{
          etapas: etapas.length,
          tarefas: totalTarefasGeral,
          despesas: 0,
        }}
      />

      {/* ABA: ETAPAS */}
      {activeTab === 'etapas' && (
        <View style={styles.etapasContainer}>
          <NovaEtapaButton onPress={handleNovaEtapaPress} />

          {etapasComMetricas && etapasComMetricas.length > 0 ? (
            etapasComMetricas.map((etapa, idx) => (
              <EtapaCard
                key={etapa.id}
                etapa={etapa}
                index={idx}
                onEdit={handleEditarEtapaPress}
                onDelete={handleExcluirEtapaPress}
                onVerTarefas={handleVerTarefasDaEtapa}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Nenhuma etapa cadastrada</Text>
              <Text style={styles.emptySubtitle}>
                Clique em "+ Nova Etapa" acima para estruturar as fases desta obra.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ABA: TAREFAS */}
      {activeTab === 'tarefas' && (
        <View style={styles.tarefasContainer}>
          <FiltroEtapas
            etapas={etapasComMetricas}
            filtroAtivo={filtroEtapa}
            onFiltroChange={setFiltroEtapa}
          />

          <NovaTarefaButton onPress={handleNovaTarefaPress} />

          {tarefasAgrupadasPorEtapa && tarefasAgrupadasPorEtapa.length > 0 ? (
            tarefasAgrupadasPorEtapa.map((grupo) => (
              <View key={grupo.etapa.id} style={styles.grupoSection}>
                <HeaderEtapa etapa={grupo.etapa} />
                {grupo.tarefas.map((tarefa) => (
                  <TarefaCard
                    key={tarefa.id}
                    tarefa={tarefa}
                    onToggleStatus={handleToggleStatusTarefa}
                    onEdit={handleEditarTarefaPress}
                    onDelete={handleExcluirTarefaPress}
                  />
                ))}
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Nenhuma tarefa encontrada</Text>
              <Text style={styles.emptySubtitle}>
                Toque em "+ Nova Tarefa" para adicionar tarefas a esta obra.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ABA: DESPESAS */}
      {activeTab === 'despesas' && (
        <View style={styles.placeholder}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Aba de Despesas da Obra</Text>
            <Text style={styles.emptySubtitle}>
              Módulo de gestão de custos e despesas em construção.
            </Text>
          </View>
        </View>
      )}

      {/* MODAIS DE ETAPA */}
      <CadastroEtapaModal
        visible={modalNovaEtapaVisible}
        onClose={() => setModalNovaEtapaVisible(false)}
        onSave={handleSalvarNovaEtapa}
      />

      <EditarEtapaModal
        visible={modalEditarEtapaVisible}
        etapa={etapaSelecionada}
        onClose={() => {
          setModalEditarEtapaVisible(false);
          setEtapaSelecionada(null);
        }}
        onSave={handleSalvarEditarEtapa}
      />

      {/* MODAIS DE TAREFA */}
      <CadastroTarefaModal
        visible={modalNovaTarefaVisible}
        etapas={etapas}
        etapaPreSelecionadaId={filtroEtapa}
        onClose={() => setModalNovaTarefaVisible(false)}
        onSave={handleSalvarNovaTarefa}
      />

      <EditarTarefaModal
        visible={modalEditarTarefaVisible}
        tarefa={tarefaSelecionada}
        etapas={etapas}
        onClose={() => {
          setModalEditarTarefaVisible(false);
          setTarefaSelecionada(null);
        }}
        onSave={handleSalvarEditarTarefa}
      />

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  etapasContainer: {
    paddingVertical: 8,
  },
  tarefasContainer: {
    paddingVertical: 8,
  },
  grupoSection: {
    marginBottom: 8,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 18,
  },
  placeholder: {
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
