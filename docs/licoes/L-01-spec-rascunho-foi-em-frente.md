# L-01 · A SPEC em rascunho seguiu para o plano de código

- **Data e lab:** 14/11/2026, Lab 2; o efeito apareceu de novo no Lab 4, em 17/12/2026
- **Ferramenta e modelo:** Cursor no modo agente

**O que aconteceu (com evidência):** A SPEC-002 foi commitada em `b8d709e` com a linha `Situação: rascunho | em revisão | aprovada`, `Dono: <quem decide>` e a conferência final desmarcada. O CA-4 não estava em Dado/Quando/Então e o header do responsável não tinha nome. No Lab 4 o planejador leu esse arquivo e parou: sem situação aprovada e sem o nome do header, recusou o plano por critério.

**Esperado:** Nenhuma construção começa enquanto a SPEC não está aprovada e cada critério não vira teste sem interpretação.

**Por que aconteceu:** A revisão da SPEC apontou os furos, mas nada no fluxo impedia o commit do rascunho. O arquivo foi tratado como entrega do Lab 2 mesmo com a conferência em aberto.

**Sugestão:** O revisor bloqueia se a SPEC citada não estiver com situação `aprovada`. O portão do contrato, em `docs/fluxo.yaml`, exige que uma pessoa marque a SPEC antes do plano seguir.

**Virou regra?** sim: `.claude/agents/revisor.md` e `docs/fluxo.yaml`, no commit que cita a L-01.
