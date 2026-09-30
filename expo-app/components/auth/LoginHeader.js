import { View, Text, Image, StyleSheet } from 'react-native';

export default function LoginHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/buildflow_logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  logo: {
    width: 300,
    height: 300,
    marginBottom: 8,
  },

  textContainer: {
    alignItems: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E7F',
    marginBottom: 8,
  },

});
