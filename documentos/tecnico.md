# Parte técnica

HTML, CSS e módulos JavaScript, sem biblioteca e sem etapa de montagem.

## Camadas

| Camada | Arquivos | O que faz |
|---|---|---|
| Som e escuta | `dsp.js`, `sintese.js`, `som.js`, `ouvido.js`, `confianca.js` | Acha a nota cantada, reconhece o acorde, alinha a frase, toca cordas e guia, liga o microfone. `confianca.js` decide quando a leitura não basta para dar resposta. |
| Conteúdo | `aulas.js`, `musicas.js`, `acordes.js` | Trilhas, passos e confirmações; músicas com nota, sílaba e acorde; desenhos dos acordes. |
| Progresso e dados | `progresso.js`, `pratica.js`, `guarda.js` | Contas de sequência, metas, conquistas e recomendação; tempo real de treino; gravação. |
| Peças | `pecas/*.js`, `desenhos.js` | Exercícios e ilustrações, usados nas aulas e em Praticar. |
| Telas | `telas/*.js`, `app.js`, `html.js` | Cada tela exporta `desenhar`, `ligar` e `acoes`. `app.js` cuida da navegação e do histórico. |

Uma peça não sabe em que tela está. Uma tela não faz conta de som. As contas de progresso não tocam na página, por isso têm teste.

## Aula

```js
{ id, nome, min, objetivo, passos: [{ titulo, texto, itens, imagem, peca }], confirma: { mede, pergunta } }
```

`mede` aponta para um resultado medido (acorde conferido, trocas por minuto, porcentagem de notas). Sem medida, a tela pergunta à pessoa e não diz que conferiu.

## Dados

Um objeto só, com `v: 2`: nome, meta, voz, aulas feitas, dias, segundos de treino por dia e área, recordes, resultado por frase, histórico e conquistas. `migrar()` traz a versão 1 para a 2 sem perder nada.

- No Claude: banco privado da pessoa, em `data/users/<id>/geral`.
- Fora do Claude: no próprio navegador (`localStorage`, chave `milt-louvor`). Não passa de um aparelho para outro.

## Quando o app se cala

- Acorde: se a leitura é fraca ou os dois acordes mais prováveis empatam, a resposta é “não ouvi com clareza”.
- Voz: se há som, mas pouca nota definida, ele diz que pode ser barulho e não dá nota.
- Música: frase sem leitura confiável não entra na porcentagem.

## Acrescentar uma música

Inclua em `js/musicas.js` com `nivel`, `ritmo`, compasso, tom e linhas de notas no formato `grau/duração`. Letra protegida por direito autoral só com autorização. `npm test` confere se sílabas, notas e compassos fecham.

## Acrescentar um acorde

Inclua o desenho em `js/acordes.js`. O reconhecimento usa as notas do desenho; não há treino a refazer.
