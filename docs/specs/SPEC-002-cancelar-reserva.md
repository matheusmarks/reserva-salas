# SPEC-002 · Cancelar Reserva

- **Situação:** aprovada
- **Dono:** grupo da disciplina (Matheus Marques; completar os demais nomes)

## Problema
Quem reservou a sala precisa desfazer a reserva. Sem isso, o horário fica ocupado mesmo quando a aula foi cancelada, e outra turma não consegue a sala.

## Quem usa
Professores (fazem e cancelam a própria reserva) e secretaria (consulta a agenda). Cerca de 80 professores, 3 salas. Nesta entrega a secretaria não cancela reserva de outro professor.

## Decisões do portão humano (17/12/2026)
O planejador parou nestes pontos. As respostas abaixo são do grupo, não do agente.

1. A SPEC está aprovada para implementação.
2. O responsável vai no header `x-responsavel`. Não é query string nem corpo.
3. Header ausente devolve 400, mesmo que o id não exista. A validação do header vem antes da busca.
4. Cancelar de novo, com o header de quem reservou, devolve 404. A reserva foi apagada, então o id não existe mais. A mensagem é a mesma do id que nunca existiu.
5. A faixa volta a ficar livre porque a reserva sai da lista. Não é um critério novo: é o CA-1 desta SPEC junto com o CA-2 da SPEC-001, que já está implementado.
6. O DELETE não lê corpo. JSON inválido no DELETE fica fora desta entrega.
7. Reserva em andamento e reserva já encerrada continuam fora de escopo: não há status especial para elas.

## Critérios de aceite
Um critério por comportamento. Sempre no formato Dado / Quando / Então, com o resultado observável.

- **CA-1** · Dado uma reserva existente com id 1, responsável `prof.ana` e início no futuro, quando faço `DELETE /reservas/1` com o header `x-responsavel: prof.ana`, então recebo 200, a reserva deixa de aparecer em `GET /reservas` e um `POST /reservas` da mesma sala e faixa devolve 201.
- **CA-2** · Dado que não existe reserva com id 99, quando faço `DELETE /reservas/99` com o header `x-responsavel: prof.ana`, então recebo 404 e o corpo `{ erro }` diz que a reserva não foi encontrada.
- **CA-3** · Dado uma reserva que já foi cancelada com sucesso pelo responsável, quando faço `DELETE` nela de novo com o mesmo header `x-responsavel`, então recebo 404 com a mesma mensagem do CA-2.
- **CA-4** · Dado uma reserva com id 1 cujo responsável é `prof.ana`, quando faço `DELETE /reservas/1` com o header `x-responsavel: prof.bruno`, então recebo 403, o corpo diz que só quem reservou pode cancelar, e a reserva continua em `GET /reservas`.
- **CA-5** · Dado uma reserva existente, quando faço `DELETE /reservas/1` sem o header `x-responsavel`, então recebo 400 e a mensagem diz para informar esse header. A reserva continua na lista.

## Fora de escopo
- Reserva em andamento (`inicio < agora < fim`) e reserva já encerrada: sem regra especial.
- Secretaria cancelar reserva de outra pessoa.
- Corpo da requisição no DELETE, inclusive JSON inválido.
- Login, notificação e reserva recorrente.

## Riscos e perguntas
- Nenhuma pergunta aberta bloqueia os critérios acima.
- O nome do header (`x-responsavel`) é convenção desta API. Se o grupo trocar o nome, os testes do CA-1, CA-4 e CA-5 mudam junto.

---
Conferência antes de aprovar (ou rode `/revisar-spec` no Claude Code):
- [x] Todo critério vira um teste automático sem interpretação
- [x] Há pelo menos um caso de erro e um caso de borda
- [x] "Fora de escopo" tem pelo menos um item
- [x] Nenhuma pergunta aberta bloqueia o primeiro critério
