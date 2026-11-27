import { useState } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../lib/components';
import { cadastrar, entrar } from '../lib/rotasAuth';
import { colors, styles } from '../styles';

export default function Auth({ navigation, cadastro }) {
  const [c, setC] = useState({ nome: '', email: '', senha: '' });
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const set = (k) => (v) => { setC((x) => ({ ...x, [k]: v })); setErro(''); };

  const enviar = async () => {
    setCarregando(true);
    try {
      const dados = await (cadastro ? cadastrar(c) : entrar(c));
      navigation.replace('Main', { screen: 'Home', params: { usuario: dados } });
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  const input = (k, ph, p) => (
    <TextInput style={styles.input} placeholder={ph} placeholderTextColor={colors.textSecondary} value={c[k]} onChangeText={set(k)} {...p} />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>{cadastro ? 'Criar conta' : 'Rotina Escolar'}</Text>
      <Text style={styles.subtitulo}>{cadastro ? 'Comece a organizar sua rotina escolar' : 'Entre para continuar'}</Text>
      {cadastro && input('nome', 'Nome')}
      {input('email', 'E-mail', { autoCapitalize: 'none', keyboardType: 'email-address' })}
      {input('senha', cadastro ? 'Senha (mín. 6 caracteres)' : 'Senha', { secureTextEntry: true })}
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <TouchableOpacity style={styles.botao} onPress={enviar} disabled={carregando}>
        <Text style={styles.botaoTexto}>{carregando ? (cadastro ? 'Cadastrando...' : 'Entrando...') : cadastro ? 'Cadastrar' : 'Entrar'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.botao, styles.botaoDemo]} onPress={() => navigation.navigate('Main')}>
        <Text style={styles.botaoTexto}>{cadastro ? 'Entrar sem cadastro (Modo Demo)' : 'Entrar sem login (Modo Demo)'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate(cadastro ? 'Login' : 'Cadastro')}>
        <Text style={styles.link}>{cadastro ? 'Já tem conta? Entrar' : 'Não tem conta? Cadastre-se'}</Text>
      </TouchableOpacity>
    </View>
  );
}