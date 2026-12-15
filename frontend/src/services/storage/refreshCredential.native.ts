import * as SecureStore from 'expo-secure-store';

const key = 'goalong.refreshCredential';

export const refreshCredential = {
  get: () => SecureStore.getItemAsync(key),
  set: (value: string) => SecureStore.setItemAsync(key, value),
  clear: () => SecureStore.deleteItemAsync(key),
};
