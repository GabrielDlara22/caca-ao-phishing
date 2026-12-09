import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMAILS, parseBody, realDomain, DOMAIN } from '../src/core/emails.js';
import { newRound, decide, click, summary, finished, emailOf } from '../src/core/game.js';

test('banco de e-mails: ids únicos, pistas e explicações completas', () => {
  assert.equal(new Set(EMAILS.map((e) => e.id)).size, EMAILS.length);
  assert.ok(EMAILS.filter((e) => e.phish).length >= 12 && EMAILS.filter((e) => !e.phish).length >= 10);
  for (const e of EMAILS) {
    assert.ok(e.subject && e.from.name && /@/.test(e.from.addr) && /^\d\d:\d\d$/.test(e.time), e.id);
    if (e.phish) assert.ok(e.clues?.length >= 2, `${e.id} precisa de pelo menos 2 pistas`);
    else assert.ok(e.why && !/==/.test(e.body), `${e.id}: legítimo precisa de "why" e não tem pistas marcadas`);
  }
});

test('legítimos internos usam o domínio certo; links legítimos são https', () => {
  for (const e of EMAILS.filter((x) => !x.phish)) {
    if (!e.external) assert.equal(realDomain(e.from.addr), DOMAIN, e.id);
    for (const p of parseBody(e.body).filter((x) => x.t === 'link')) assert.match(p.url, /^https:\/\//, `${e.id}: ${p.url}`);
  }
});

test('nenhum phishing usa o domínio verdadeiro da empresa sem estar marcado como falsificado', () => {
  for (const e of EMAILS.filter((x) => x.phish)) if (realDomain(e.from.addr) === DOMAIN) assert.ok(e.spoof && e.external, e.id);
});

test('domínio real ignora subdomínios enganosos', () => {
  assert.equal(realDomain('rh@empresaexemplo.com.br.atualiza-dados.com'), 'atualiza-dados.com');
  assert.equal(realDomain('http://nuvemdocs.secure-share.ru/login'), 'secure-share.ru');
  assert.equal(realDomain('ti@empresaexemplo.com.br'), 'empresaexemplo.com.br');
});

test('corpo: links, pistas e QR', () => {
  const p = parseBody('Oi ==urgente== veja [aqui](http://x.com) [QR] fim');
  assert.deepEqual(p.map((x) => x.t), ['text', 'clue', 'text', 'link', 'text', 'qr', 'text']);
});

test('rodada: 12 e-mails, metade golpe, mesma semente dá a mesma rodada', () => {
  const r = newRound(42);
  assert.equal(r.ids.length, 12);
  assert.equal(r.ids.filter((id) => emailOf(id).phish).length, 6);
  assert.deepEqual(newRound(42).ids, r.ids);
  assert.notDeepEqual(newRound(43).ids, r.ids);
});

test('pontuação: acerto, sequência, golpe que passou, falso positivo e clique', () => {
  const r = newRound(7);
  const phish = r.ids.filter((id) => emailOf(id).phish), legit = r.ids.filter((id) => !emailOf(id).phish);
  assert.equal(decide(r, phish[0], true).points, 100);
  assert.equal(decide(r, phish[1], true).points, 100);
  assert.equal(decide(r, phish[2], true).points, 110, 'bônus de sequência');
  assert.equal(decide(r, phish[3], false).points, -100);
  assert.equal(decide(r, legit[0], true).points, -40);
  assert.equal(click(r, legit[1], 'link').safe, true);
  assert.equal(click(r, phish[4], 'link').safe, false);
  click(r, phish[4], 'link');
  assert.equal(Object.keys(r.clicks).length, 1, 'clique conta uma vez por e-mail');
  const s = summary(r);
  assert.equal(s.missed, 1); assert.equal(s.fp, 1); assert.equal(s.clicks, 1);
});

test('rodada perfeita vira "Firewall humano"', () => {
  const r = newRound(99);
  for (const id of r.ids) decide(r, id, emailOf(id).phish);
  assert.ok(finished(r));
  assert.equal(summary(r).rank.title, 'Firewall humano');
});
