import { TouchableOpacity, View } from 'react-native';
import { Campo, Card, Chips, Cores, Tela, Text } from '../lib/components';
import { useCrud } from '../lib/hooks';
import { listar, salvar as gravarLista } from '../lib/rotasAgenda';
import { MATERIAS_PADRAO, PALETA } from '../lib/utils';
import { styles } from '../styles';

const LISTAS = ['tarefas', 'horarios', 'notas', 'atividades', 'metas'];

const renomear = async (de, para) => {
  for (const k of LISTAS) {
    const lista = await listar(k);
    if (lista.some((x) => x.materia === de)) await gravarLista(k, lista.map((x) => (x.materia === de ? { ...x, materia: para } : x)));
  }
};

export default function MateriasScreen() {
  const { itens, salvar, f, gravar, remover } = useCrud('materias', { nome: '', cor: PALETA[0] });
  const { nome, cor } = f.campos;

  const existe = (n, ignorar) => itens.some((m) => m.id !== ignorar && m.nome.toLowerCase() === n.trim().toLowerCase());

  const confirmar = async () => {
    if (!nome.trim()) return f.setErro('Digite o nome da matéria.');
    if (existe(nome, f.editandoId)) return f.setErro('Essa matéria já existe.');
    const antigo = itens.find((m) => m.id === f.editandoId)?.nome;
    if (antigo && antigo !== nome.trim()) await renomear(antigo, nome.trim());
    gravar({ nome: nome.trim(), cor });
  };

  const sugestoes = MATERIAS_PADRAO.filter((n) => !existe(n));
  const adicionar = (lista) => salvar([...itens, ...lista.map((n, i) => ({ id: `${Date.now()}${i}`, nome: n, cor: PALETA[(itens.length + i) % PALETA.length] }))]);

  return (
    <Tela
      dados={itens} f={f} onSubmit={confirmar} vazio="Nenhuma matéria cadastrada."
      campos={<>
        <Campo f={f} k="nome" ph="Nome da matéria" />
        <Text style={styles.rotulo}>Cor</Text>
        <Cores valor={cor} onChange={f.set('cor')} />
      </>}
      resumo={<>
        {sugestoes.length ? (
          <View>
            <Text style={styles.rotulo}>Sugestões (toque para adicionar)</Text>
            <Chips opcoes={sugestoes} valor="" onChange={(n) => adicionar([n])} />
            <TouchableOpacity onPress={() => adicionar(sugestoes)}>
              <Text style={styles.linkAcao}>Adicionar todas</Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <Text style={styles.contador}>{itens.length} matéria(s)</Text>
      </>}
      renderItem={({ item }) => (
        <Card cor={item.cor} onPress={() => f.editar(item)} onRemover={() => remover(item.id)}>
          <Text style={styles.cardTitulo}>{item.nome}</Text>
        </Card>
      )}
    />
  );
}