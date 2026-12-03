import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const app = initializeApp({
  apiKey: 'AIzaSyD3vm6uUakGd9lBHjC7DYCGcZk2OKtgeP8',
  authDomain: 'projeto-prog3-pp3.firebaseapp.com',
  projectId: 'projeto-prog3-pp3',
  storageBucket: 'projeto-prog3-pp3.firebasestorage.app',
  messagingSenderId: '794080210017',
  appId: '1:794080210017:web:b93a87062713ac8f280e20',
});

const criarAuth = () => {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app);
  }
};

export const auth = criarAuth();
export const db = getFirestore(app);