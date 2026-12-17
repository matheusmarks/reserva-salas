# L-03 · O commit saiu com Co-authored-by de um agente

- **Data e lab:** 13/11/2026 e 14/11/2026, Labs 1 e 2; corrigido em 17/12/2026
- **Ferramenta e modelo:** Cursor no modo agente

**O que aconteceu (com evidência):** Os commits `94e2e5f` (CA-3) e `1ee46fc` (SPEC-002) traziam no rodapé `Co-authored-by: Cursor <cursoragent@cursor.com>`. O `AGENTS.md` diz que o commit é do usuário do git, não do agente. Os dois ainda não tinham sido enviados. O `git reflog` mostra `filter-branch: rewrite`: as mensagens atuais são `a181c91` e `b8d709e`, sem o rodapé. Os commits desta sessão (`dc71708`, `347986e`, `19e7fe9` e os demais) foram conferidos com `git log -1` e não têm esse rodapé.

**Esperado:** `git log` mostra só `Matheus Marques <marquesmatheusoliveira01@gmail.com>`, sem `Co-authored-by` de Claude, Codex, Cursor ou Grok.

**Por que aconteceu:** A ferramenta acrescentou o rodapé na hora do commit. A regra do `AGENTS.md` estava no contexto, mas nenhum portão lia a mensagem do commit.

**Sugestão:** Depois de cada commit, ler a mensagem. Se o rodapé aparecer, reescrever antes do push, enquanto o commit for só local.

**Virou regra?** sim: já estava no `AGENTS.md` ("o commit nunca deve ser feito com o usuário do agente"). A correção é a reescrita local antes do push, não uma regra nova.
