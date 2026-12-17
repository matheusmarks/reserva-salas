# L-02 · Cancelar uma reserva fez a próxima repetir um id que ainda existia

- **Data e lab:** 17/12/2026, Lab 4
- **Ferramenta e modelo:** Cursor no modo agente, subagentes construtor e revisor

**O que aconteceu (com evidência):** `criarReserva` usava `id: reservas.length + 1`. O `DELETE` faz `splice` e a lista encolhe. Com a reserva 1 de `prof.ana` cancelada e a reserva 2 de `prof.bruno` ainda na lista, a reserva nova da ana também saía com id 2. O revisor marcou **BLOQUEADO** apontando `src/reservas.js` e `src/app.js`. O teste escrito depois falhou antes da correção:

```
AssertionError [ERR_ASSERTION]: Expected "actual" to be strictly unequal to: 2
    at test/app.test.js:187:12
    actual: 2
    expected: 2
    operator: 'notStrictEqual'
```

Os CA-1 a CA-5 usavam uma reserva só, então `npm test` tinha fechado 21/21 sem ver o caso.

**Esperado:** O id de quem ficou na lista não muda, e a reserva nova recebe outro id. Quem cancela o id novo não esbarra na reserva que continuou.

**Por que aconteceu:** O id era o tamanho da lista, e o teste do cancelamento não tinha duas reservas ao mesmo tempo. O construtor seguiu o plano, que não pedia esse caso. O revisor, com contexto separado, viu.

**Sugestão:** Id monotônico, guardado em quem segura a lista, e um teste com duas reservas. O revisor bloqueia de novo se o id voltar a ser o tamanho de uma lista que a mudança também esvazia.

**Virou regra?** sim: o código em `19e7fe9` (`proximoId` em `src/app.js`) e o item da L-02 em `.claude/agents/revisor.md`.
