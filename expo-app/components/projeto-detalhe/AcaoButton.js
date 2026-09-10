import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function AcaoButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.icon}>✓</Text>
      <Text style={styles.text}>Concluir Projeto & Finalizar Obra</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#2C3E7F',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 18,
    color: '#FFF',
  },
  text: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
