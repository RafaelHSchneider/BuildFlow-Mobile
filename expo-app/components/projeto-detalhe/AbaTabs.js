import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function AbaTabs({ activeTab, onTabChange, counts = {} }) {
  const tabs = [
    { id: 'etapas', label: 'Etapas', icon: '📋', count: counts.etapas ?? 0 },
    { id: 'tarefas', label: 'Tarefas', icon: '✓', count: counts.tarefas ?? 0 },
    { id: 'despesas', label: 'Despesas', icon: '💰', count: counts.despesas ?? 0 },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tab, activeTab === tab.id && styles.tabActive]}
          onPress={() => onTabChange(tab.id)}
        >
          <Text style={styles.icon}>{tab.icon}</Text>
          <Text
            style={[
              styles.label,
              activeTab === tab.id && styles.labelActive,
            ]}
          >
            {tab.label}
          </Text>
          {tab.count > 0 && (
            <Text
              style={[
                styles.badge,
                activeTab === tab.id && styles.badgeActive,
              ]}
            >
              {tab.count}
            </Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#2C3E7F',
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
  },
  labelActive: {
    color: '#2C3E7F',
  },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#999',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  badgeActive: {
    color: '#2C3E7F',
    backgroundColor: '#EEF2FF',
  },
});
