// Interface do Caça ao Phishing: caixa de entrada, leitura com inspeção de links e anexos, decisão e correção.
import { parseBody, realDomain, DOMAIN } from '../core/emails.js';
import { newRound, emailOf, decide, click, summary, finished, TIPS } from '../core/game.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STORE = 'caca-ao-phishing.v1';
let R = null;
const UI = { sel: null, details: false, name: '' };

function save() { try { localStorage.setItem(STORE, JSON.stringify({ R, name: UI.name })); } catch { /* ok */ } }
function load() { try { const s = JSON.parse(localStorage.getItem(STORE)); if (s?.R) { R = s.R; UI.name = s.name ?? ''; } } catch { /* novo */ } }

const COLORS = ['#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#fb923c', '#2dd4bf'];
const color = (s) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = (n) => n.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();

// ------------------------------------------------------------------ caixa de entrada
function renderList() {
  const unread = R.ids.filter((id) => !R.opened[id]).length;
  $('#unread').textContent = unread ? `${unread} não lida${unread > 1 ? 's' : ''}` : 'tudo lido';
  $('#list').innerHTML = R.ids.map((id) => {
    const e = emailOf(id), a = R.answers[id];
    return `<button class="mail ${R.opened[id] ? 'read' : 'unread'}" data-id="${id}" aria-current="${UI.sel === id}">
      <span class="from">${esc(e.from.name)}</span><span class="time">${a ? `<span class="res">${a.correct ? '✅' : '❌'}</span> ` : ''}${e.attachments ? '📎 ' : ''}${e.time}</span>
      <span class="subj">${esc(e.subject)}</span></button>`;
  }).join('');
  $('#kProg').textContent = `${Object.keys(R.answers).length}/${R.ids.length}`;
  $('#kScore').textContent = R.score;
  $('#kStreak').textContent = R.streak;
}

// ------------------------------------------------------------------ leitura
function qrSvg(seed) {
  let s = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const n = 25, cells = [];
  const finder = (x, y) => [[0, 0, 7], [1, 1, 5], [2, 2, 3]].map(([d, , w], k) => `<rect x="${x + d}" y="${y + d}" width="${w}" height="${w}" fill="${k === 1 ? '#fff' : '#000'}"/>`).join('');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
    if (!inF && rnd() > 0.52) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code">${cells.join('')}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
}

function renderReader() {
  const box = $('#reader');
  if (!UI.sel) { box.innerHTML = `<p class="empty">📬 Selecione um e-mail na caixa de entrada.<br><br>Metade destes 12 e-mails é golpe. Investigue antes de decidir: <b>clique no remetente</b> para ver o endereço e <b>passe o mouse nos links</b> sem clicar.</p>`; return; }
  const e = emailOf(UI.sel), a = R.answers[UI.sel];
  R.opened[UI.sel] = true;
  let n = 0;
  const body = parseBody(e.body).map((p) => {
    if (p.t === 'text') return esc(p.v);
    if (p.t === 'qr') return qrSvg(e.id);
    if (p.t === 'link') return `<a data-url="${esc(p.url)}" tabindex="0">${esc(p.v)}</a>`;
    n++;
    return `<span class="clue ${a ? 'on' : ''}">${esc(p.v)}</span>`;
  }).join('');
  const addrDomain = realDomain(e.from.addr);
  box.innerHTML = `
    ${e.external ? '<div class="ext">⚠️ [EXTERNO] Este e-mail veio de fora da organização. Cuidado com links e anexos.</div>' : ''}
    <h1>${esc(e.subject)}</h1>
    <div class="sender"><span class="avatar" style="background:${color(e.from.name)}">${esc(initials(e.from.name))}</span>
      <div><button class="sname" data-act="details" title="Clique para ver o endereço">${esc(e.from.name)} <small>${UI.details ? '▴' : '▾ ver endereço'}</small></button><div class="meta">Para: você · hoje, ${e.time}</div></div></div>
    ${UI.details ? `<div class="details"><b>De:</b> ${esc(e.from.name)} &lt;${esc(e.from.addr)}&gt;<br><b>Domínio real:</b> ${esc(addrDomain)} ${addrDomain === DOMAIN ? '(da empresa)' : ''}${e.replyTo ? `<br><b>Responder para:</b> ${esc(e.replyTo)}` : ''}</div>` : ''}
    ${e.attachments ? `<div class="atts">${e.attachments.map((x, i) => `<button class="att" data-att="${i}">📎 ${esc(x.name)} <small>${esc(x.size)}</small></button>`).join('')}</div>` : ''}
    <div class="body" id="body">${body}</div>
    ${a ? verdict(e, a) : `<div class="decide"><button class="btn phish" data-decide="1">🎣 Reportar phishing</button><button class="btn legit" data-decide="0">✅ É legítimo</button></div>`}`;
  save();
}

function verdict(e, a) {
  const titles = { pego: '🎣 Golpe pego!', legitimo: '✅ Certo, é legítimo.', caiu: '🪝 Você caiu! Era phishing.', 'falso-positivo': '🚨 Falso alarme: era legítimo.' };
  const clicked = R.clicks[e.id] ? `<p>⚠️ Você ${R.clicks[e.id] === 'link' ? 'clicou num link' : 'abriu o anexo'} deste golpe (−50). Num e-mail de verdade, isso já poderia ter roubado sua senha ou instalado um vírus.</p>` : '';
  const body = e.phish ? `<p>Pistas (os trechos suspeitos estão destacados no texto):</p><ol>${e.clues.map((c) => `<li>${esc(c).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</li>`).join('')}</ol>` : `<p>${esc(e.why)}</p>`;
  return `<div class="verdict ${a.correct ? 'good' : 'bad'}"><h3>${titles[a.kind]} <small>(${a.points > 0 ? '+' : ''}${a.points})</small></h3>${clicked}${body}${nextBtn()}</div>`;
}

function nextBtn() {
  const next = R.ids.find((id) => !R.answers[id]);
  return next ? `<p><button class="btn primary" data-next="${next}">Próximo e-mail →</button></p>` : '<p><button class="btn primary" data-act="end">Ver resultado 🏁</button></p>';
}

// ------------------------------------------------------------------ resultado e certificado
function showEnd() {
  const s = summary(R);
  $('#endBody').innerHTML = `<div class="rank"><b>${s.rank.icon}</b><strong>${esc(s.rank.title)}</strong><p>${esc(s.rank.text)}</p></div>
    <div class="stats"><div><b>${s.pct}%</b>acertos</div><div><b>${s.caught}/6</b>golpes pegos</div><div><b>${s.score}</b>pontos</div><div><b>${s.missed}</b>golpes que passaram</div><div><b>${s.fp}</b>falsos alarmes</div><div><b>${s.clicks}</b>cliques perigosos</div></div>
    <p><b>Certificado de participação</b> (bom para treinamento de equipe):</p>
    <div class="row"><input id="certName" placeholder="Seu nome" value="${esc(UI.name)}"><button class="btn" data-act="print">🖨️ Imprimir / PDF</button></div>
    <p class="row" style="margin-top:14px"><button class="btn primary" data-act="new">🔁 Nova rodada (outros e-mails)</button><button class="btn" data-act="tips">💡 Revisar as dicas</button></p>`;
  $('#endDlg').showModal();
}

function printCert() {
  const s = summary(R);
  UI.name = $('#certName').value.trim() || 'Participante';
  save();
  $('#cert').innerHTML = `<h1>Certificado</h1><p>Certificamos que</p><div class="name">${esc(UI.name)}</div><p>concluiu o treinamento prático <b>Caça ao Phishing</b>, identificando ${s.caught} de 6 golpes com ${s.pct}% de acerto, e alcançou o nível <b>${esc(s.rank.title)}</b>.</p><p>${new Date().toLocaleDateString('pt-BR', { dateStyle: 'long' })}</p>`;
  window.print();
}

// ------------------------------------------------------------------ eventos
function open(id) { UI.sel = id; UI.details = false; renderList(); renderReader(); $('#reader').scrollTop = 0; }
function showClick(safe, what) {
  $('#clickBody').innerHTML = safe
    ? `<h3 style="margin-top:0">🔗 ${what === 'link' ? 'Link aberto' : 'Anexo aberto'}</h3><p>Neste caso era seguro. Mas o hábito certo é <b>passar o mouse antes</b> e conferir o endereço.</p><button class="btn primary" data-close>Ok</button>`
    : `<h3 style="margin-top:0">🪝 Opa! Você ${what === 'link' ? 'clicou no link' : 'abriu o anexo'}.</h3><p>Num ataque de verdade, isso abriria uma página falsa pedindo sua senha, ou instalaria um programa malicioso. <b>−50 pontos.</b></p><p>Dica: passe o mouse (ou segure o dedo) no link e leia o endereço que aparece no canto da tela.</p><button class="btn primary" data-close>Entendi</button>`;
  $('#clickDlg').showModal();
}

function bind() {
  $('#list').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) open(b.dataset.id); });
  const reader = $('#reader');
  reader.addEventListener('click', (ev) => {
    const link = ev.target.closest('a[data-url]');
    if (link) { ev.preventDefault(); const r = click(R, UI.sel, 'link'); showClick(r.safe, 'link'); renderList(); save(); return; }
    const att = ev.target.closest('[data-att]');
    if (att) { const r = click(R, UI.sel, 'attachment'); showClick(r.safe, 'anexo'); renderList(); save(); return; }
    const d = ev.target.closest('[data-decide]');
    if (d) { decide(R, UI.sel, d.dataset.decide === '1'); renderList(); renderReader(); save(); if (finished(R)) setTimeout(showEnd, 900); return; }
    const nx = ev.target.closest('[data-next]');
    if (nx) open(nx.dataset.next);
  });
  // passar o mouse no link mostra o endereço real, como no navegador
  reader.addEventListener('mouseover', (ev) => { const a = ev.target.closest('a[data-url]'); if (a) { $('#status').textContent = `🔗 ${a.dataset.url}`; $('#status').hidden = false; } });
  reader.addEventListener('mouseout', (ev) => { if (ev.target.closest('a[data-url]')) $('#status').hidden = true; });
  reader.addEventListener('focusin', (ev) => { const a = ev.target.closest('a[data-url]'); if (a) { $('#status').textContent = `🔗 ${a.dataset.url}`; $('#status').hidden = false; } });
  reader.addEventListener('focusout', () => { $('#status').hidden = true; });
  let press;
  reader.addEventListener('touchstart', (ev) => { const a = ev.target.closest('a[data-url]'); if (a) press = setTimeout(() => { $('#status').textContent = `🔗 ${a.dataset.url}`; $('#status').hidden = false; }, 350); }, { passive: true });
  reader.addEventListener('touchend', () => clearTimeout(press));
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-act]')?.dataset.act;
    if (a === 'details') { UI.details = !UI.details; renderReader(); }
    if (a === 'new') { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); R = newRound(); UI.sel = null; renderList(); renderReader(); save(); toast('📨 Nova caixa de entrada com outros e-mails!'); }
    if (a === 'tips') { $('#tipsBody').innerHTML = TIPS.map(([t, d]) => `<div class="tip"><b>${esc(t)}</b><br>${esc(d)}</div>`).join(''); $('#tipsDlg').showModal(); }
    if (a === 'help') $('#helpDlg').showModal();
    if (a === 'end') showEnd();
    if (a === 'print') printCert();
  });
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (ev) => { if (ev.target === d || ev.target.closest('[data-close]')) d.close(); });
}

let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }

load();
if (!R) R = newRound();
bind();
renderList();
renderReader();
if (!localStorage.getItem(STORE + '.seen')) { $('#helpDlg').showModal(); localStorage.setItem(STORE + '.seen', '1'); }
