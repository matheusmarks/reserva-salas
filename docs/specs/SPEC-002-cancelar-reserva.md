# SPEC-002 · Cancelar Reserva

- **Situação:** rascunho | em revisão | aprovada
- **Dono:** <quem decide sobre esta funcionalidade>

## Problema
- Garantir que os usuários que fizeram a reserva consigam fazer o cancelar

## Quem usa
Professores (fazem a reserva) e secretaria (consulta a agenda). Cerca de 80 professores, 3 salas.

## Critérios de aceite
Um critério por comportamento. Sempre no formato Dado / Quando / Então, com o resultado observável.
- **CA-1** · Dado uma reserva existente com id 1 e início no futuro, quando faço DELETE /reservas/1 informando o mesmo responsavel (header da requisição) da reserva, então recebo 200 e a reserva deixa de aparecer em GET /reservas. 
- **CA-2** · Dado que não existe reserva com id 99, quando faço DELETE /reservas/99, então recebo 404 com mensagem de reserva não encontrada.
- **CA-3** · Dado uma reserva que já foi cancelada com sucesso, quando faço DELETE nela de novo, então recebo 404.
- **CA-4** Quando o responsável que deseja fazer o cancelamento não é o dono daquela reserva, então retorna o status 403.

## Fora de escopo
- Reserva em andamento (inicio < agora < fim) e reserva já encerrada.

## Riscos e perguntas
- Efeito no conflito de horário: depois de cancelar, a mesma faixa precisa voltar a ficar livre para nova reserva. Isso interage direto com o CA-2 da SPEC-001, que ainda é um TODO em src/reservas.js.

- Corpo vazio ou JSON inválido na requisição.

---
Conferência antes de aprovar (ou rode `/revisar-spec` no Claude Code):
- [ ] Todo critério vira um teste automático sem interpretação
- [ ] Há pelo menos um caso de erro e um caso de borda
- [ ] "Fora de escopo" tem pelo menos um item
- [ ] Nenhuma pergunta aberta bloqueia o primeiro critério
