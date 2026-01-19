import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

type StorageDriver = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  deleteItem: (key: string) => Promise<void>;
};

const isWeb = Platform.OS === "web";

const webStorage: StorageDriver = {
  async getItem(key) {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  },
  async setItem(key, value) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  },
  async deleteItem(key) {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(key);
  },
};

const nativeStorage: StorageDriver = {
  async getItem(key) {
    return SecureStore.getItemAsync(key);
  },
  async setItem(key, value) {
    await SecureStore.setItemAsync(key, value);
  },
  async deleteItem(key) {
    await SecureStore.deleteItemAsync(key);
  },
};

export const storage: StorageDriver = isWeb ? webStorage : nativeStorage;
