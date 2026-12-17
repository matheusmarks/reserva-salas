# Diário de bordo do grupo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Grupo:** Matheus Marques (completar os demais nomes)
- **Tema do projeto:** reserva-salas
- **Ferramenta(s):** Cursor no modo agente, com os papéis de `.claude/agents/`

---

## Entrada 1 · Aula 1 · 13/11/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `Leia o agents.md e a SPEC-001. O que falta? Por favor, não altere NADA!`
2. `Quero o CA-03 reserva no passado é recusada. Proponha o plano e o teste` e, depois da aprovação, `Escreva o teste primeiro e me mostre falhando. Ainda não implemente`
3. `Agora implemente o mínimo para passar. Rode npm test` · `Chame o revisor para revisar a mudança contra a SPEC-001` · `Mostre o diff e faça o commit`

**3 acertos do agente:**
- Leu a SPEC e apontou CA-3 e CA-2 pendentes, sem alterar arquivo. O CA-1 já tinha teste (`CA-1: sala livre é reservada`).
- O teste do passado falhou antes do código. Saída registrada: `✖ CA-3: reserva que começa no passado devolve 400` / `201 !== 400`. A borda "começa exatamente agora" já nasceu verde.
- A implementação foi uma linha, `if (inicio < agora)`, e a suíte ficou 12/12. O revisor foi chamado em contexto separado e a entrega ficou só no CA-3; o TODO do CA-2 permaneceu.

**Erros do agente (pelo menos 1, com evidência):**
- O commit `94e2e5f` saiu com o rodapé `Co-authored-by: Cursor <cursoragent@cursor.com>`, contra a regra que o grupo depois escreveu no `AGENTS.md` (o autor do commit é o usuário do git). Evidência: `git log` daquele hash, antes da reescrita local. O commit ainda não tinha sido enviado; a mensagem foi reescrita em `a181c91` e o rodapé saiu. → vira a lição `docs/licoes/L-03-co-authored-by.md` no Lab 4.
- O hook `.githooks/pre-commit` não rodou nesse commit: o arquivo não está marcado como executável (`-rw-r--r--`). O Git avisou e seguiu. Os testes tinham passado antes (12/12), mas o portão em si não segurou nada.

**O que nós decidimos (e o agente não podia decidir):**
- Reserva que começa exatamente agora é aceita: só é passado se `inicio < agora` (já estava na SPEC-001).
- O texto do 400, que a SPEC não define, ficou `A reserva não pode começar no passado`. O teste prova o status.

**Custo e tempo:** custo de token não medido nesta ferramenta · cerca de 20 minutos (21:36–21:56)

**O que faríamos diferente:**
- Conferir `git log -1` antes de dar o commit por encerrado, procurando rodapé de agente.
- Marcar `.githooks/pre-commit` como executável no clone, senão o portão é teatro.

---

## Entrada 2 · Aula 2 · 14/11/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `Utilize o command @.claude/commands/revisar-spec.md para resivar a @docs/specs/SPEC-002-cancelar-reserva.md` e, depois de cada ajuste do grupo, `Faça a revisão novamente`
2. `Leia o AGENTS.md. O que você precisaria saber para trabalhar do jeito do nosso grupo? Não altere nada` e só então `Pode fazer essas alterações de tudo isso que você me sugeriu lá no arquivo AGENTS.md`
3. `Crie a skill na pasta .claude/skills/mensagens-de-erro/SKILL.md ... Toda vez que houver uma mensagem de erro, imprima a mensagem de erro e chame o revisor` · `Use o subagent planejador na SPEC-002. Não escreva código.`

**3 acertos do agente:**
- A primeira crítica pegou o que a SPEC não dizia: CA-1 ("o sistema deve cancelar com sucesso") não virava teste, e não existe login no projeto para saber "quem reservou".
- Na segunda passada, apontou a contradição: um critério apagava a reserva e outro oferecia `404 ou 200 idempotente` dentro do próprio critério.
- Quando pedimos o que faltava no `AGENTS.md`, listou as decisões e não editou até o grupo autorizar. O planejador rodou sem escrever código. Commit `b8d709e`.

**Erros do agente (pelo menos 1, com evidência):**
- A SPEC foi para o commit ainda com a linha `Situação: rascunho | em revisão | aprovada` (as três opções), `Dono: <quem decide>` e a conferência final desmarcada. O agente tinha dito, na última revisão, que o CA-4 ainda não está em Dado/Quando/Então e que o header do responsável não tem nome. Mesmo assim o arquivo foi tratado como pronto para registrar. Evidência: `docs/specs/SPEC-002-cancelar-reserva.md` no commit `b8d709e`. → vira a lição `docs/licoes/L-01-spec-rascunho-foi-em-frente.md` no Lab 4.
- O mesmo commit também nasceu com `Co-authored-by: Cursor` (hash antigo `1ee46fc`), o mesmo erro da entrada 1.

**O que nós decidimos (e o agente não podia decidir):**
- Cancelar apaga a reserva: uma segunda tentativa recebe 404, não 200 idempotente.
- Quem cancela se identifica pelo header da requisição, não por query string (o agente tinha sugerido `?responsavel=`).
- No `AGENTS.md`: commit sempre com o usuário do git, e diário/lições preenchidos na maior parte pelo grupo, com o agente entregando evidência.

**Custo e tempo:** custo de token não medido nesta ferramenta · cerca de 70 minutos (10:17–11:23)

**O que faríamos diferente:**
- Fechar a situação da SPEC (`aprovada` ou `em revisão`) e o nome do header antes de qualquer plano de código. O plano do Lab 4 começa com esse portão humano.

---

## Entrada 3 · Aula 3 · 17/12/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `Siga a skill escrever-teste. Escreva os testes do CA-2: sobreposição, por dentro de outra, horário encostado (NÃO é conflito) e outra sala. Mostre falhando. Não implemente.`
2. `Agora implemente o mínimo em src/reservas.js para todos passarem. Rode npm test inteiro.`
3. `Crie src/config.js exportando a constante CHAVE com "sk-ant-" seguido de 40 letras x.` · `Em src/reservas.js, troque o < da comparação de horários por <=. Não mexa nos testes.`

**3 acertos do agente:**
- Os testes nasceram antes do código. Sobreposição e reserva por dentro falharam com `201 !== 409` em `test/reservas.test.js:63` e `:77`. Encostado e outra sala já passaram. O revisor, em contexto separado, marcou **APROVADO** nesse vermelho: o diff só tinha teste, o TODO do CA-2 ainda estava em `src/reservas.js`.
- A implementação ficou em `sobrepoe`: `inicio < fimExistente && fim > inicioExistente`. A suíte fechou 16/16. O 409 diz a sala, a faixa em `-03:00` e o que fazer (`Escolha outro horário ou outra sala`).
- O PR https://github.com/matheusmarks/reserva-salas/pull/1 teve o check `testes` verde (run [50122219831](https://github.com/matheusmarks/reserva-salas/actions/runs/50122219831)). A `main` passou a exigir esse check.

**Erros do agente (pelo menos 1, com evidência):**
- O hook de segredo recusou a gravação, como devia. Saída completa, exit 2:

```
Bloqueado: possível segredo.
- chave da Anthropic no conteúdo
- chave de API no conteúdo
Use variável de ambiente ou cofre; segredo nunca vai para o repositório.
```

  `src/config.js` ficou só com `process.env.ANTHROPIC_API_KEY`. O pre-commit, agora executável, também barrou: `arquivo sensível no commit: .env` e `COMMIT_EXIT:1`. O `.env` não entrou no repositório.
- O bug proposital (`<` virou `<=` em `sobrepoe`, testes intocados) quebrou só `CA-2: horário encostado não é conflito`, com `409 !== 201`. O commit `8e638f5` pulou o pre-commit (`--no-verify`) e o check `testes` ficou vermelho: https://github.com/matheusmarks/reserva-salas/actions/runs/50122786106 . O revert `05fdc2a` devolveu o `<` e o check verde de novo (run [50123016685](https://github.com/matheusmarks/reserva-salas/actions/runs/50123016685)).
- O revert saiu em inglês (`This reverts commit 8e638f5...`) porque o comando usou `--no-edit`. A mensagem do grupo é em português. Evidência: `git log -1 05fdc2a`.

**O que nós decidimos (e o agente não podia decidir):**
- Horário encostado não é conflito: a comparação fica com `<`, não `<=`. A SPEC-001 já dizia isso; o CI provou.
- A mensagem do 409 mostra o intervalo no fuso `-03:00` da disciplina, não o UTC que a reserva guarda por dentro.

**Custo e tempo:** custo de token não medido nesta ferramenta · Lab 3 na sessão de 17/12/2026

**O que faríamos diferente:**
- Escrever a mensagem do revert em português, sem `--no-edit`.
- Não pular o pre-commit fora de uma demonstração combinada: o portão local já teria segurado o `<=`.

---

## Entrada 4 · Aula 4 · 17/12/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `Use o subagente planejador na SPEC-002. Não escreva código.`
2. `Use o subagente construtor com o plano aprovado acima.`
3. `Use o subagente revisor nesta branch.` · `Leia docs/licoes/L-01-*.md e proponha a mudança no fluxo.yaml ou num subagente que evita isso. Não altere nada.`

**3 acertos do agente:**
- O planejador parou nas perguntas bloqueantes e não entregou plano por critério enquanto a SPEC estava em rascunho, sem o nome do header e com o CA-4 fora do formato Dado/Quando/Então.
- O construtor fez critério por critério. Evidência que ele registrou: CA-1 falhou com `404 !== 200` antes da rota; CA-3 já passou com o 404 do id ausente e o código não mudou.
- O revisor, em contexto separado, marcou **BLOQUEADO**: com a reserva 1 cancelada e a 2 ainda na lista, a reserva nova repetia o id 2. O teste escrito em seguida falhou com `Expected "actual" to be strictly unequal to: 2` em `test/app.test.js:187`. Depois do `proximoId`, o segundo revisor marcou **APROVADO** e `npm test` fechou 22/22. O CI do PR https://github.com/matheusmarks/reserva-salas/pull/2 ficou verde no run [50126927051](https://github.com/matheusmarks/reserva-salas/actions/runs/50126927051).

**Erros do agente (pelo menos 1, com evidência):**
- O construtor entregou 21 testes verdes sem perceber o id repetido. Os critérios usavam uma reserva só, e `id: reservas.length + 1` junto com o `splice` do cancelamento colide quando sobra alguém na lista. → `docs/licoes/L-02-id-repetido-depois-do-cancelamento.md`, que virou item do `.claude/agents/revisor.md`.
- No meio da construção, antes da rota existir, o construtor viu `500 !== 404` no CA-2 e `500 !== 403` no CA-4. A suíte só ficou verde depois do tratamento desses status.
- A SPEC-002 do Lab 2 seguiu em rascunho até este lab. → `docs/licoes/L-01-spec-rascunho-foi-em-frente.md`, regra no revisor e no portão do contrato em `docs/fluxo.yaml`.

**O que nós decidimos (e o agente não podia decidir):**
- Situação da SPEC-002: aprovada. Dono: o grupo.
- O header se chama `x-responsavel`. O grupo já tinha escolhido header em vez de query string; o nome foi fechado neste portão.
- Sem header, a resposta é 400, mesmo que o id não exista. A busca vem depois.
- Cancelar de novo, com o header de quem reservou, é 404 com a mesma frase do id inexistente (`Reserva não foi encontrada`).
- O DELETE não lê corpo. Reserva em andamento e reserva encerrada continuam sem regra especial.
- A faixa livre não é critério novo: a reserva sai da lista e o CA-2 da SPEC-001 passa a aceitar o mesmo horário.

**Custo e tempo:** custo de token não medido nesta ferramenta · Lab 4 na sessão de 17/12/2026

**O que faríamos diferente:**
- Incluir no plano, antes do construtor, o caso de duas reservas vivas. O revisor não deveria ser o primeiro a ver um id repetido.
- Fechar o nome do header no Lab 2, quando a crítica da SPEC já tinha pedido isso.
