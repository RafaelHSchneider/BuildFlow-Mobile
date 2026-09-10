import { useState } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { MOCK_DATA } from '../constants/mockData';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import DashboardTitle from '../components/dashboard/DashboardTitle';
import StatsGrid from '../components/dashboard/StatsGrid';
import StatusDistribution from '../components/dashboard/StatusDistribution';
import ObrasSection from '../components/dashboard/ObrasSection';
import CadastroButton from '../components/dashboard/CadastroButton';

export default function Dashboard({ onMenuPress }) {
  const [data] = useState(MOCK_DATA);

  const handleCadastroPress = () => {
    // TODO: Navegar para tela de cadastro
    console.log('Cadastro pressionado');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <DashboardHeader onMenuPress={onMenuPress} />
      <DashboardTitle />
      <StatsGrid stats={data.stats} />
      <StatusDistribution distribuicao={data.distribuicao} />
      <ObrasSection obrasDestaque={data.obrasDestaque} />
      <CadastroButton onPress={handleCadastroPress} />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
});
