import AsyncStorage from '@react-native-async-storage/async-storage';

const chaveUsuario = async (chave) => {
  const u = await AsyncStorage.getItem('usuario');
  let uid = 'demo';
  try { uid = (u && JSON.parse(u).uid) || 'demo'; } catch {}
  return `${uid}:${chave}`;
};

export const listar = async (chave) => {
  const v = await AsyncStorage.getItem(await chaveUsuario(chave));
  return v ? JSON.parse(v) : [];
};

export const salvar = async (chave, itens) => AsyncStorage.setItem(await chaveUsuario(chave), JSON.stringify(itens));

export const apagar = async (chave, id) => salvar(chave, (await listar(chave)).filter((x) => x.id !== id));