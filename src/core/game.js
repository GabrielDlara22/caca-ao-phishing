// Rodada do jogo: sorteia e-mails, registra decisões, cliques perigosos e calcula o resultado.
import { EMAILS } from './emails.js';

/** Gerador pseudoaleatório com semente (rodadas reproduzíveis). */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function newRound(seed = Date.now(), size = 12) {
  const r = rng(seed);
  const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const half = Math.floor(size / 2);
  const pick = [...shuffle(EMAILS.filter((e) => e.phish)).slice(0, half), ...shuffle(EMAILS.filter((e) => !e.phish)).slice(0, size - half)];
  const ids = pick.sort((a, b) => b.time.localeCompare(a.time)).map((e) => e.id); // caixa de entrada: mais recente primeiro
  return { seed, ids, answers: {}, clicks: {}, opened: {}, streak: 0, best: 0, score: 0 };
}

export const emailOf = (id) => EMAILS.find((e) => e.id === id);

/** O jogador clicou num link ou abriu um anexo. Em phishing, isso conta como "caiu". */
export function click(round, id, what) {
  const e = emailOf(id);
  if (round.answers[id]) return { safe: true, already: true };
  if (!e.phish) return { safe: true };
  if (what === 'attachment' && !e.attachments?.some((a) => a.bad)) return { safe: true };
  if (!round.clicks[id]) { round.clicks[id] = what; round.score -= 50; }
  return { safe: false };
}

/** Decisão: reportar como phishing (true) ou marcar como legítimo (false). */
export function decide(round, id, reported) {
  if (round.answers[id]) return round.answers[id];
  const e = emailOf(id);
  const correct = reported === e.phish;
  let points = 0, kind;
  if (correct) { round.streak++; points = 100 + Math.min(50, Math.max(0, round.streak - 2) * 10); kind = e.phish ? 'pego' : 'legitimo'; }
  else { round.streak = 0; points = e.phish ? -100 : -40; kind = e.phish ? 'caiu' : 'falso-positivo'; }
  round.best = Math.max(round.best, round.streak);
  round.score += points;
  round.answers[id] = { reported, correct, points, kind };
  return round.answers[id];
}

export const finished = (round) => round.ids.every((id) => round.answers[id]);

export function summary(round) {
  const a = Object.entries(round.answers);
  const right = a.filter(([, x]) => x.correct).length;
  const caught = a.filter(([, x]) => x.kind === 'pego').length;
  const missed = a.filter(([, x]) => x.kind === 'caiu').length;
  const fp = a.filter(([, x]) => x.kind === 'falso-positivo').length;
  const clicks = Object.keys(round.clicks).length;
  const pct = a.length ? Math.round((right / a.length) * 100) : 0;
  const rank = pct === 100 && !clicks ? { icon: '🛡️', title: 'Firewall humano', text: 'Nenhum golpe passou por você. A Segurança da Informação te agradece!' }
    : pct >= 85 && !missed ? { icon: '🎣', title: 'Caçador de phishing', text: 'Excelente olho. Só ajuste os detalhes dos e-mails legítimos.' }
      : pct >= 65 ? { icon: '🤨', title: 'Desconfiado', text: 'Bom caminho! Revise as pistas dos que escaparam: domínio, "responder para" e anexos.' }
        : { icon: '🐟', title: 'Isca fácil', text: 'Os golpistas iam adorar você. Leia as dicas e jogue de novo: melhora rápido!' };
  return { total: round.ids.length, answered: a.length, right, caught, missed, fp, clicks, pct, score: round.score, best: round.best, rank };
}

export const TIPS = [
  ['Olhe o domínio de verdade', 'É o final do endereço, antes do .com/.com.br: "empresaexemplo.com.br.atualiza-dados.com" é do site atualiza-dados.com.'],
  ['Passe o mouse antes de clicar', 'O texto do link pode dizer qualquer coisa. O endereço real aparece no rodapé do navegador ou do Outlook.'],
  ['Desconfie da pressa', '"Hoje", "em 2 horas", "sua conta será bloqueada": a urgência existe para você não pensar.'],
  ['Senha só no lugar de sempre', 'Nenhuma empresa séria pede senha, código ou dados bancários por link de e-mail.'],
  ['Anexos perigosos', '.html, .htm, .zip, .exe, .docm e extensão dupla ("pdf.html"). Boleto e mensagem de voz não vêm assim.'],
  ['"Mudamos de banco"', 'Mudança de dados de pagamento se confirma por telefone, com o contato que você já tinha, nunca pelo próprio e-mail.'],
  ['Aviso [EXTERNO]', 'Se diz ser da diretoria ou do RH mas veio de fora, o remetente foi falsificado.'],
  ['Na dúvida, reporte', 'Um falso alarme custa 1 minuto da TI. Um clique errado pode parar a empresa.'],
];
