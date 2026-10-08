import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Text } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function SearchBar({ onSearch }) {
  const [searchText, setSearchText] = useState('');

  const handleChangeText = (text) => {
    setSearchText(text);
    onSearch(text);
  };

  return (
    <View style={styles.searchContainer}>
      <AppIcon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar por projeto ou cliente..."
        placeholderTextColor="#999"
        value={searchText}
        onChangeText={handleChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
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
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
});
