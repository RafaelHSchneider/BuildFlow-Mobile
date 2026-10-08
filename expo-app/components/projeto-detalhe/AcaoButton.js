import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import AppIcon from '../common/AppIcon';

export default function AcaoButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <AppIcon name="checkmark-circle" size={18} color="#FFF" />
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
  text: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
