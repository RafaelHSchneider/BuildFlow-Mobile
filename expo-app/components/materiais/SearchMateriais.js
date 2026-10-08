import { useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function SearchMateriais({ onSearch }) {
  const [searchText, setSearchText] = useState('');

  const handleChangeText = (text) => {
    setSearchText(text);
    onSearch(text);
  };

  return (
    <View style={styles.container}>
      <AppIcon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
      <TextInput
        style={styles.input}
        placeholder="Buscar material por nome, unidade..."
        placeholderTextColor="#999"
        value={searchText}
        onChangeText={handleChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
});
