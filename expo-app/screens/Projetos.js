import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { PROJETOS_MOCK_DATA } from '../constants/mockData';
import ProjetosHeader from '../components/projetos/ProjetosHeader';
import ProjetosTitle from '../components/projetos/ProjetosTitle';
import SearchBar from '../components/projetos/SearchBar';
import FilterTabs from '../components/projetos/FilterTabs';
import ProjetoCard from '../components/projetos/ProjetoCard';

export default function Projetos({ onMenuPress, onProjetoPress }) {
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState('todos');
  const [data] = useState(PROJETOS_MOCK_DATA);

  // Filter and search projetos
  const filteredProjetos = useMemo(() => {
    let filtered = data.projetos;

    // Apply status filter
    if (activeFilter !== 'todos') {
      filtered = filtered.filter((p) => p.status === activeFilter);
    }

    // Apply search filter
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.nome.toLowerCase().includes(search) ||
          p.construtora.toLowerCase().includes(search)
      );
    }

    return filtered;
  }, [data.projetos, activeFilter, searchText]);

  const handleNovoProjetoPress = () => {
    // TODO: Navigate to novo projeto screen
    console.log('Novo projeto pressionado');
  };

  const handleProjetoPress = (projeto) => {
    onProjetoPress(projeto);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <ProjetosHeader onMenuPress={onMenuPress} />
      <ProjetosTitle onNovoProjetoPress={handleNovoProjetoPress} />
      <SearchBar onSearch={setSearchText} />
      <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      <View style={styles.projetosContainer}>
        {filteredProjetos.map((projeto) => (
          <ProjetoCard
            key={projeto.id}
            projeto={projeto}
            onPress={() => handleProjetoPress(projeto)}
          />
        ))}
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  projetosContainer: {
    paddingVertical: 8,
  },
});
