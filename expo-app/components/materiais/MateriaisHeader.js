import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function MateriaisHeader({ onMenuPress }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <AppIcon name="menu" size={26} color="#2C3E7F" />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>A</Text>
        </View>
        <View>
          <Text style={styles.logoName}>BuildFlow</Text>
          <Text style={styles.logoSubtext}>Materiais</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  menuButton: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 24,
    color: '#2C3E7F',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginLeft: 12,
  },
  logoBadge: {
    backgroundColor: '#2C3E7F',
    borderRadius: 6,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  logoName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  logoSubtext: {
    fontSize: 11,
    color: '#999',
  },
});
