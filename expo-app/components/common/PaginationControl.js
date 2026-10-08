import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PaginationControl({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, !canGoPrevious && styles.buttonDisabled]}
        onPress={() => canGoPrevious && onPageChange(currentPage - 1)}
        disabled={!canGoPrevious}
        activeOpacity={0.7}
      >
        <Text style={[styles.buttonText, !canGoPrevious && styles.buttonTextDisabled]}>
          ◀ Anterior
        </Text>
      </TouchableOpacity>

      <View style={styles.pageIndicator}>
        <Text style={styles.pageNumber}>
          {currentPage} / {Math.max(totalPages, 1)}
        </Text>
        <Text style={styles.totalItemsText}>
          {totalItems} {totalItems === 1 ? 'item' : 'itens'}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, !canGoNext && styles.buttonDisabled]}
        onPress={() => canGoNext && onPageChange(currentPage + 1)}
        disabled={!canGoNext}
        activeOpacity={0.7}
      >
        <Text style={[styles.buttonText, !canGoNext && styles.buttonTextDisabled]}>
          Próxima ▶
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#2C3E7F',
  },
  buttonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  buttonTextDisabled: {
    color: '#94A3B8',
    fontWeight: '500',
  },
  pageIndicator: {
    alignItems: 'center',
  },
  pageNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  totalItemsText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
});