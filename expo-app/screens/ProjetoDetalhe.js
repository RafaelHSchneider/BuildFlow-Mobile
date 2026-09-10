import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { PROJETO_DETALHE_MOCK_DATA } from '../constants/mockData';
import ProjetoDetalheHeader from '../components/projeto-detalhe/ProjetoDetalheHeader';
import ProjetoInfo from '../components/projeto-detalhe/ProjetoInfo';
import ProgressoGlobal from '../components/projeto-detalhe/ProgressoGlobal';
import AcaoButton from '../components/projeto-detalhe/AcaoButton';
import AbaTabs from '../components/projeto-detalhe/AbaTabs';
import EtapaCard from '../components/projeto-detalhe/EtapaCard';
import FiltroEtapas from '../components/projeto-detalhe/FiltroEtapas';
import HeaderEtapa from '../components/projeto-detalhe/HeaderEtapa';
import TarefaCard from '../components/projeto-detalhe/TarefaCard';
import NovaTarefaButton from '../components/projeto-detalhe/NovaTarefaButton';

export default function ProjetoDetalhe({ onBackPress }) {
  const [activeTab, setActiveTab] = useState('etapas');
  const [projeto] = useState(PROJETO_DETALHE_MOCK_DATA);
  const [filtroEtapa, setFiltroEtapa] = useState('todas');

  const handleAcao = () => {
    console.log('Concluir projeto pressionado');
  };

  const handleNovaTarefa = () => {
    console.log('Nova tarefa pressionado');
  };

  // Filter tarefas by etapa
  const tarefasFiltradasPorEtapa = useMemo(() => {
    if (filtroEtapa === 'todas') {
      return projeto.tarefas;
    }
    return projeto.tarefas.filter((t) => t.etapaId === filtroEtapa);
  }, [projeto.tarefas, filtroEtapa]);

  // Group tarefas by etapa
  const tarefasAgrupadasPorEtapa = useMemo(() => {
    const grouped = {};
    tarefasFiltradasPorEtapa.forEach((tarefa) => {
      if (!grouped[tarefa.etapaId]) {
        grouped[tarefa.etapaId] = {
          etapa: projeto.etapas.find((e) => e.id === tarefa.etapaId),
          tarefas: [],
        };
      }
      grouped[tarefa.etapaId].tarefas.push(tarefa);
    });
    return Object.values(grouped);
  }, [tarefasFiltradasPorEtapa, projeto.etapas]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <ProjetoDetalheHeader onBackPress={onBackPress} projeto={projeto} />
      <ProjetoInfo projeto={projeto} />
      <ProgressoGlobal projeto={projeto} />
      <AcaoButton onPress={handleAcao} />
      <AbaTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'etapas' && (
        <View style={styles.etapasContainer}>
          {projeto.etapas.map((etapa) => (
            <EtapaCard key={etapa.id} etapa={etapa} />
          ))}
        </View>
      )}

      {activeTab === 'tarefas' && (
        <View style={styles.tarefasContainer}>
          <FiltroEtapas
            etapas={projeto.etapas}
            filtroAtivo={filtroEtapa}
            onFiltroChange={setFiltroEtapa}
          />
          <NovaTarefaButton onPress={handleNovaTarefa} />
          {tarefasAgrupadasPorEtapa.map((grupo) => (
            <View key={grupo.etapa.id}>
              <HeaderEtapa etapa={grupo.etapa} />
              {grupo.tarefas.map((tarefa) => (
                <TarefaCard key={tarefa.id} tarefa={tarefa} />
              ))}
            </View>
          ))}
        </View>
      )}

      {activeTab === 'despesas' && (
        <View style={styles.placeholder}>
          {/* TODO: Implementar aba de despesas */}
        </View>
      )}

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  etapasContainer: {
    paddingVertical: 8,
  },
  tarefasContainer: {
    paddingVertical: 8,
  },
  placeholder: {
    height: 200,
  },
});
