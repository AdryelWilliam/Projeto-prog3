import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const contexto = async (chave) => {
  let uid = 'demo';
  try { uid = JSON.parse((await AsyncStorage.getItem('usuario')) || 'null')?.uid || 'demo'; } catch {}
  return { uid, local: `${uid}:${chave}`, ref: uid === 'demo' ? null : doc(db, 'usuarios', uid, 'listas', chave) };
};

export const listar = async (chave) => {
  const { local, ref } = await contexto(chave);
  if (ref) {
    try {
      const snap = await getDoc(ref);
      const itens = snap.exists() ? snap.data().itens : [];
      await AsyncStorage.setItem(local, JSON.stringify(itens));
      return itens;
    } catch {}
  }
  const v = await AsyncStorage.getItem(local);
  return v ? JSON.parse(v) : [];
};

export const salvar = async (chave, itens) => {
  const { local, ref } = await contexto(chave);
  const limpos = JSON.parse(JSON.stringify(itens));
  await AsyncStorage.setItem(local, JSON.stringify(limpos));
  if (ref) setDoc(ref, { itens: limpos }).catch(() => {});
};

export const apagar = async (chave, id) => salvar(chave, (await listar(chave)).filter((x) => x.id !== id));