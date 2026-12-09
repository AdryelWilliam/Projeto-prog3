import { useState } from 'react';
import { View } from 'react-native';
import { Campo, Card, Filtro, Seletor, SeletorMateria, Tela, Text } from '../lib/components';
import { useCrud, useMaterias } from '../lib/hooks';
import { colors, styles } from '../styles';
import { COR_TIPO, TIPOS, dataHora, dataValida, hojeMs, mascaraData, paraData, rotuloDias, sincronizarEvento } from '../lib/utils';

export default function CalendarioScreen() {
  const { itens, f, gravar, remover } = useCrud('atividades', { titulo: '', data: '', tipo: 'Tarefa', materia: '', obs: '' });
  const [filtroTipo, setFiltroTipo] = useState('Todas');
  const [periodo, setPeriodo] = useState('Próximas');
  const { titulo, data, tipo, materia, obs } = f.campos;
  const { nomes, cor } = useMaterias();

  const confirmar = async () => {
    if (!titulo || !data) return f.setErro('Preencha o título e a data.');
    if (!dataValida(data)) return f.setErro('Data inválida. Use dd/mm.');
    const inicio = dataHora(data);
    const eventoId = await sincronizarEvento(itens.find((x) => x.id === f.editandoId)?.eventoId, {
      title: `${tipo}: ${titulo}`,
      notes: [materia, obs].filter(Boolean).join(' · '),
      startDate: inicio,
      endDate: new Date(inicio.getTime() + 86399000),
      allDay: true,
    });
    gravar({ titulo, data, tipo, materia, obs, eventoId });
    setPeriodo('Todas');
    setFiltroTipo('Todas');
  };

  const hoje = hojeMs();
  const proximas = itens.filter((a) => paraData(a.data) >= hoje).length;
  const lista = itens
    .filter((a) => filtroTipo === 'Todas' || a.tipo === filtroTipo)
    .filter((a) => periodo === 'Todas' || (periodo === 'Próximas' ? paraData(a.data) >= hoje : paraData(a.data) < hoje))
    .sort((a, b) => (periodo === 'Passadas' ? -1 : 1) * (paraData(a.data) - paraData(b.data)));

  return (
    <Tela
      titulo="Calendário" dados={lista} f={f} onSubmit={confirmar} vazio="Nenhuma atividade aqui."
      campos={<>
        <Campo f={f} k="titulo" ph="Título da atividade" />
        <Campo f={f} k="data" ph="Data (ex: 2509)" mask={mascaraData} keyboardType="number-pad" />
        <Seletor rotulo="Tipo" opcoes={TIPOS} valor={tipo} onChange={f.set('tipo')} />
        <SeletorMateria nomes={nomes} valor={materia} onChange={f.set('materia')} opcional />
        <Campo f={f} k="obs" ph="Observação (opcional)" />
      </>}
      resumo={<>
        <View style={styles.chips}>
          <Filtro opcoes={['Próximas', 'Passadas', 'Todas']} valor={periodo} onChange={setPeriodo} />
          <Filtro opcoes={['Todas', ...TIPOS]} valor={filtroTipo} onChange={setFiltroTipo} />
        </View>
        <Text style={styles.contador}>{proximas} atividade(s) próxima(s) de {itens.length}</Text>
      </>}
      renderItem={({ item }) => (
        <Card
          cor={cor(item.materia)}
          esq={<View style={[styles.dataBox, { backgroundColor: COR_TIPO[item.tipo] || colors.olive }]}><Text style={styles.dataTexto}>{item.data}</Text></View>}
          onPress={() => f.editar(item)} onRemover={() => remover(item.id)}
        >
          <Text style={styles.cardTitulo}>{item.titulo}</Text>
          {item.obs ? <Text style={styles.cardDescricao}>{item.obs}</Text> : null}
          <Text style={[styles.cardTipo, { color: COR_TIPO[item.tipo] || colors.textSecondary }]}>{item.tipo}{item.materia ? ` · ${item.materia}` : ''} · {rotuloDias(item.data)}</Text>
        </Card>
      )}
    />
  );
}