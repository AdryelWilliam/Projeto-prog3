import { useState } from 'react';
import { View } from 'react-native';
import { Campo, Card, Filtro, SeletorMateria, Tela, Text } from '../lib/components';
import { useCrud, useMaterias } from '../lib/hooks';
import { ERRO, dataHora, dataValida, hojeMs, mascaraData, paraData, rotuloDias, sincronizarEvento } from '../lib/utils';
import { styles } from '../styles';

export default function ProvasScreen() {
  const { itens, f, gravar, remover } = useCrud('atividades', { titulo: '', data: '', materia: '', obs: '' });
  const [periodo, setPeriodo] = useState('Todas');
  const { titulo, data, materia, obs } = f.campos;
  const { nomes, cor } = useMaterias();

  const confirmar = async () => {
    if (!materia) return f.setErro('Escolha a matéria.');
    if (!data) return f.setErro('Preencha a data.');
    if (!dataValida(data)) return f.setErro('Data inválida. Use dd/mm.');
    const t = titulo || `Prova de ${materia}`;
    const inicio = dataHora(data);
    const eventoId = await sincronizarEvento(itens.find((x) => x.id === f.editandoId)?.eventoId, {
      title: t.startsWith('Prova') ? t : `Prova: ${t}`,
      notes: [materia, obs].filter(Boolean).join(' · '),
      startDate: inicio,
      endDate: new Date(inicio.getTime() + 86399000),
      allDay: true,
    });
    gravar({ titulo: t, data, materia, obs, eventoId }, { tipo: 'Prova' });
    setPeriodo('Todas');
  };

  const hoje = hojeMs();
  const provas = itens.filter((a) => a.tipo === 'Prova');
  const proximas = provas.filter((a) => paraData(a.data) >= hoje).length;
  const lista = provas
    .filter((a) => periodo === 'Todas' || (periodo === 'Próximas' ? paraData(a.data) >= hoje : paraData(a.data) < hoje))
    .sort((a, b) => (periodo === 'Passadas' ? -1 : 1) * (paraData(a.data) - paraData(b.data)));

  return (
    <Tela
      titulo="Provas" dados={lista} f={f} onSubmit={confirmar} vazio="Nenhuma prova aqui."
      campos={<>
        <SeletorMateria nomes={nomes} valor={materia} onChange={f.set('materia')} />
        <Campo f={f} k="titulo" ph="Assunto (opcional, ex: Funções)" />
        <Campo f={f} k="data" ph="Data (ex: 2509)" mask={mascaraData} keyboardType="number-pad" />
        <Campo f={f} k="obs" ph="Conteúdo ou observação (opcional)" />
      </>}
      resumo={<>
        <View style={styles.chips}>
          <Filtro opcoes={['Todas', 'Próximas', 'Passadas']} valor={periodo} onChange={setPeriodo} />
        </View>
        <Text style={styles.contador}>{proximas} prova(s) próxima(s) de {provas.length}</Text>
      </>}
      renderItem={({ item }) => {
        const c = cor(item.materia) || ERRO;
        return (
          <Card
            cor={c}
            esq={<View style={[styles.dataBox, { backgroundColor: c }]}><Text style={styles.dataTexto}>{item.data}</Text></View>}
            onPress={() => f.editar(item)} onRemover={() => remover(item.id)}
          >
            <Text style={styles.cardTitulo}>{item.titulo}</Text>
            {item.obs ? <Text style={styles.cardDescricao}>{item.obs}</Text> : null}
            <Text style={[styles.cardTipo, { color: c }]}>{item.materia ? `${item.materia} · ` : ''}{rotuloDias(item.data)}</Text>
          </Card>
        );
      }}
    />
  );
}