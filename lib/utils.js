import * as Calendar from 'expo-calendar';
import { colors } from '../styles';

export const ERRO = colors.erro;

export const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DIAS_SEMANA = ['Dom', ...DIAS];
export const PRIORIDADES = ['Baixa', 'Média', 'Alta'];
export const COR_PRIORIDADE = { Baixa: colors.olive, Média: colors.tan, Alta: ERRO };
export const TIPOS = ['Prova', 'Trabalho', 'Tarefa', 'Evento'];
export const COR_TIPO = { Prova: ERRO, Trabalho: colors.tan, Tarefa: colors.olive, Evento: '#3B6E8F' };
export const PALETA = [colors.olive, colors.azul, colors.roxo, colors.rosa, colors.tan, '#C9783B', '#2E8B8B'];
export const MATERIAS_PADRAO = ['Matemática', 'Português', 'História', 'Geografia', 'Física', 'Química', 'Biologia', 'Inglês', 'Artes', 'Educação Física', 'Filosofia', 'Sociologia', 'Literatura', 'Redação'];

export const hojeMs = () => new Date().setHours(0, 0, 0, 0);

const ano = (d, m) => {
  const y = new Date().getFullYear();
  return new Date(y, m - 1, d).getTime() < hojeMs() - 180 * 86400000 ? y + 1 : y;
};

export const paraData = (s) => {
  const [d, m] = s.split('/').map(Number);
  return new Date(ano(d || 1, m || 1), (m || 1) - 1, d || 1).getTime();
};

export const dataValida = (s) => {
  const m = /^(\d{1,2})\/(\d{1,2})$/.exec(s);
  if (!m) return false;
  const d = new Date(2024, +m[2] - 1, +m[1]);
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1];
};

export const horaValida = (s) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(s);

export const mascaraData = (v) => {
  const n = v.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
};

export const mascaraHora = (v) => {
  const n = v.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
};

export const toMin = (s) => {
  const [h, m] = (s || '0:0').split(':').map(Number);
  return h * 60 + m;
};

export const rotuloDias = (data) => {
  const n = Math.round((paraData(data) - hojeMs()) / 86400000);
  return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : n > 1 ? `Em ${n} dias` : 'Já passou';
};

export const corNota = (n) => (n >= 7 ? colors.olive : n >= 5 ? colors.tan : ERRO);

export const dataHora = (data, hora = '0:0') => {
  const [d, m] = data.split('/').map(Number);
  const [h, mi] = hora.split(':').map(Number);
  return new Date(ano(d, m), m - 1, d, h, mi);
};

export async function calendarioPadrao() {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') return null;
  const cals = (await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT)).filter((c) => c.allowsModifications);
  const google = cals.find((c) => /google|gmail/i.test(`${c.source?.name} ${c.source?.type}`));
  return google || cals.find((c) => c.isPrimary) || cals[0] || null;
}

export async function sincronizarEvento(eventoId, evento) {
  try {
    const cal = await calendarioPadrao();
    if (!cal) return eventoId || null;
    const dados = { ...evento, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
    if (eventoId) {
      try {
        await Calendar.updateEventAsync(eventoId, dados);
        return eventoId;
      } catch {}
    }
    return await Calendar.createEventAsync(cal.id, dados);
  } catch {
    return eventoId || null;
  }
}

export async function apagarEvento(eventoId) {
  if (!eventoId) return;
  try {
    await Calendar.deleteEventAsync(eventoId);
  } catch {}
}