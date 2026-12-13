# Contract: `data/questions.json`

Ficheiro UTF-8 com um array JSON de perguntas. Editado à mão; validado por `validateBank()`
(`js/quiz.js`) no arranque e por `tests/questions.test.js`.

```json
[
  {
    "id": "q01",
    "text": "Qual é o rio mais longo de Portugal continental?",
    "options": ["Douro", "Tejo", "Mondego", "Guadiana"],
    "answer": 1
  }
]
```

## Regras de validação

1. A raiz é um array com pelo menos 8 elementos; o conteúdo entregue tem exatamente 40.
2. `id`: string não vazia, única no ficheiro.
3. `text`: string não vazia (após `trim`), única no ficheiro.
4. `options`: array de 3 ou 4 strings não vazias, sem duplicados dentro da pergunta.
5. `answer`: inteiro com `0 ≤ answer < options.length`.
6. Campos extra são ignorados.

`validateBank()` devolve `{ ok: true }` ou `{ ok: false, errors: string[] }` (uma mensagem por
problema, com o `id` ou a posição da pergunta). Em `ok: false` a app mostra o erro de
carregamento (research.md, R4).

## Conteúdo

- Português de Portugal (ortografia do AO90, vocabulário europeu).
- Cultura geral sem dependência de atualidade (nada que mude com o tempo).
- Uma única resposta inequivocamente correta; distratores plausíveis.
