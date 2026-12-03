import AsyncStorage from '@react-native-async-storage/async-storage';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth } from './firebase';

const MENSAGENS = {
  'auth/email-already-in-use': 'Esse e-mail já está cadastrado.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/invalid-credential': 'E-mail ou senha inválidos.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/too-many-requests': 'Muitas tentativas. Tente de novo mais tarde.',
};

const abrirSessao = async (u, nome) => {
  const dados = { uid: u.uid, nome: nome ?? u.displayName ?? '', email: u.email };
  await AsyncStorage.setItem('usuario', JSON.stringify(dados));
  return dados;
};

const tentar = async (fn) => {
  try {
    return await fn();
  } catch (e) {
    throw new Error(MENSAGENS[e?.code] || 'Não foi possível concluir. Tente de novo.');
  }
};

export async function cadastrar({ nome, email, senha }) {
  email = email.trim();
  if (!nome.trim() || !email || !senha) throw new Error('Preencha todos os campos.');
  if (senha.length < 6) throw new Error(MENSAGENS['auth/weak-password']);
  return tentar(async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email, senha);
    await updateProfile(user, { displayName: nome.trim() });
    return abrirSessao(user, nome.trim());
  });
}

export async function entrar({ email, senha }) {
  email = email.trim();
  if (!email || !senha) throw new Error('Preencha todos os campos.');
  return tentar(async () => abrirSessao((await signInWithEmailAndPassword(auth, email, senha)).user));
}

export const sair = async () => {
  await signOut(auth).catch(() => {});
  await AsyncStorage.removeItem('usuario');
};