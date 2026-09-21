import * as Crypto from 'expo-crypto';

/**
 * Gera um UUID v4 seguro para identificar novos registros locais offline
 */
export const generateUUID = () => {
  return Crypto.randomUUID();
};
