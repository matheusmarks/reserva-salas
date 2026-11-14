---
name: mensagens-de-erro
description: Quando surgir uma mensagem de erro, imprima o erro, chame o revisor e sugira melhorias para resolvê-lo. Use sempre que um comando, teste ou execução falhar e houver mensagem de erro.
---
# Mensagens de erro

Toda vez que houver uma mensagem de erro, imprima a mensagem de erro e chame o revisor e sugira melhorias para resolver o erro.

## Regras
- Imprima a mensagem de erro por completo, como o comando ou a exceção devolveu. Não resuma, não traduza e não omita trecho.
- Em seguida, chame o subagente `revisor` (`.claude/agents/revisor.md`). Espere o parecer antes de propor a correção.
- Com o erro e o parecer, sugira melhorias concretas para resolver o erro: arquivo, o que mudar e por que isso resolve.
- Só altere código se a pessoa pedir. Não altere nem apague um teste para o erro sumir.

## Modelo
```
Mensagem de erro
<saída completa>

Revisor
<APROVADO ou BLOQUEADO, tabela de critérios e achados>

Melhorias
1. <arquivo>: <o que mudar> — <por que isso resolve o erro>
```

## Antes de entregar
1. A mensagem de erro está impressa na íntegra.
2. O revisor foi chamado e o parecer está na resposta.
3. Cada melhoria aponta o erro que ela resolve.
