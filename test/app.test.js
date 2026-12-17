// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

const AGORA_FIXO = '2026-12-01T08:00:00-03:00';

const PEDIDO_ANA = {
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
};

// Servidor novo por teste: o primeiro POST deste processo é sempre o id 1.
async function comServidorProprio(fn) {
  const servidor = createServer(criarApp({ agora: () => new Date(AGORA_FIXO) }));
  await new Promise((ok) => servidor.listen(0, ok));
  const basePropria = `http://localhost:${servidor.address().port}`;
  try {
    await fn(basePropria);
  } finally {
    await new Promise((ok) => servidor.close(ok));
  }
}

test('CA-1: dono cancela e a faixa volta a ficar livre', async () => {
  await comServidorProprio(async (basePropria) => {
    const criar = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(criar.status, 201);
    const criada = await criar.json();
    assert.equal(criada.id, 1);

    const cancelar = await fetch(`${basePropria}/reservas/1`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(cancelar.status, 200);
    await cancelar.json();

    const lista = await (await fetch(`${basePropria}/reservas`)).json();
    assert.equal(lista.some((r) => r.id === 1), false);

    const deNovo = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(deNovo.status, 201);
  });
});

test('CA-2: id inexistente devolve 404', async () => {
  await comServidorProprio(async (basePropria) => {
    const cancelar = await fetch(`${basePropria}/reservas/99`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(cancelar.status, 404);
    const corpo = await cancelar.json();
    assert.equal(corpo.erro, 'Reserva não foi encontrada');
  });
});

test('CA-3: cancelar de novo devolve 404', async () => {
  await comServidorProprio(async (basePropria) => {
    const criar = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(criar.status, 201);
    await criar.json();

    const primeiro = await fetch(`${basePropria}/reservas/1`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(primeiro.status, 200);
    await primeiro.json();

    const segundo = await fetch(`${basePropria}/reservas/1`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(segundo.status, 404);
    const corpo = await segundo.json();
    assert.equal(corpo.erro, 'Reserva não foi encontrada');
  });
});

test('CA-4: outro responsável recebe 403 e a reserva permanece', async () => {
  await comServidorProprio(async (basePropria) => {
    const criar = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(criar.status, 201);
    const criada = await criar.json();
    assert.equal(criada.id, 1);

    const cancelar = await fetch(`${basePropria}/reservas/1`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.bruno' },
    });
    assert.equal(cancelar.status, 403);
    const corpo = await cancelar.json();
    assert.equal(corpo.erro, 'Só quem reservou pode cancelar');

    const lista = await (await fetch(`${basePropria}/reservas`)).json();
    assert.equal(lista.some((r) => r.id === 1), true);
  });
});

test('CA-1: cancelar uma reserva não reutiliza o id de quem ficou', async () => {
  await comServidorProprio(async (basePropria) => {
    const ana = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(ana.status, 201);
    assert.equal((await ana.json()).id, 1);

    const bruno = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...PEDIDO_ANA, sala: 'auditorio', responsavel: 'prof.bruno' }),
    });
    assert.equal(bruno.status, 201);
    assert.equal((await bruno.json()).id, 2);

    const cancelarAna = await fetch(`${basePropria}/reservas/1`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(cancelarAna.status, 200);
    await cancelarAna.json();

    const nova = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(nova.status, 201);
    const novaReserva = await nova.json();
    assert.notEqual(novaReserva.id, 2);

    const cancelarNova = await fetch(`${basePropria}/reservas/${novaReserva.id}`, {
      method: 'DELETE',
      headers: { 'x-responsavel': 'prof.ana' },
    });
    assert.equal(cancelarNova.status, 200);

    const lista = await (await fetch(`${basePropria}/reservas`)).json();
    assert.equal(lista.some((r) => r.id === 2 && r.responsavel === 'prof.bruno'), true);
  });
});

test('CA-5: sem header x-responsavel devolve 400 e a reserva permanece', async () => {
  await comServidorProprio(async (basePropria) => {
    const criar = await fetch(`${basePropria}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(PEDIDO_ANA),
    });
    assert.equal(criar.status, 201);
    await criar.json();

    const semHeader = await fetch(`${basePropria}/reservas/1`, { method: 'DELETE' });
    assert.equal(semHeader.status, 400);
    const corpo = await semHeader.json();
    assert.equal(corpo.erro, 'Informe o header x-responsavel');

    const lista = await (await fetch(`${basePropria}/reservas`)).json();
    assert.equal(lista.some((r) => r.id === 1), true);

    const inexistente = await fetch(`${basePropria}/reservas/99`, { method: 'DELETE' });
    assert.equal(inexistente.status, 400);
    const corpoInexistente = await inexistente.json();
    assert.equal(corpoInexistente.erro, 'Informe o header x-responsavel');
  });
});
