import AsyncStorage from '@react-native-async-storage/async-storage';

const ler = async () => JSON.parse((await AsyncStorage.getItem('contas')) || '[]');

const abrirSessao = async ({ senha, ...dados }) => {
  await AsyncStorage.setItem('usuario', JSON.stringify(dados));
  return dados;
};

export async function cadastrar({ nome, email, senha }) {
  email = email.trim().toLowerCase();
  if (!nome.trim() || !email || !senha) throw new Error('Preencha todos os campos.');
  if (senha.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
  const contas = await ler();
  if (contas.some((x) => x.email === email)) throw new Error('Esse e-mail já está cadastrado.');
  const conta = { uid: Date.now().toString(), nome: nome.trim(), email, senha };
  await AsyncStorage.setItem('contas', JSON.stringify([...contas, conta]));
  return abrirSessao(conta);
}

export async function entrar({ email, senha }) {
  email = email.trim().toLowerCase();
  if (!email || !senha) throw new Error('Preencha todos os campos.');
  const conta = (await ler()).find((x) => x.email === email && x.senha === senha);
  if (!conta) throw new Error('E-mail ou senha inválidos.');
  return abrirSessao(conta);
}

export const sair = () => AsyncStorage.removeItem('usuario');