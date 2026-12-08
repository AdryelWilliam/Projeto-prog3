import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const contexto = async (chave) => {
  let uid = null;
  try { uid = JSON.parse((await AsyncStorage.getItem('usuario')) || 'null')?.uid || null; } catch {}
  return { local: uid && `${uid}:${chave}`, ref: uid && doc(db, 'usuarios', uid, 'listas', chave) };
};

export const listar = async (chave) => {
  const { local, ref } = await contexto(chave);
  if (!local) return [];
  try {
    const snap = await getDoc(ref);
    const itens = snap.exists() ? snap.data().itens : [];
    await AsyncStorage.setItem(local, JSON.stringify(itens));
    return itens;
  } catch {}
  const v = await AsyncStorage.getItem(local);
  return v ? JSON.parse(v) : [];
};

export const salvar = async (chave, itens) => {
  const { local, ref } = await contexto(chave);
  if (!local) return;
  const limpos = JSON.parse(JSON.stringify(itens));
  await AsyncStorage.setItem(local, JSON.stringify(limpos));
  setDoc(ref, { itens: limpos }).catch(() => {});
};

export const apagar = async (chave, id) => salvar(chave, (await listar(chave)).filter((x) => x.id !== id));