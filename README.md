# Milt Louvor

Sua música começa aqui.

App para aprender violão e canto do zero, com músicas cristãs. O microfone mostra as notas desafinadas da voz e os acordes errados do violão. O som é analisado no próprio aparelho e não é enviado para lugar nenhum.

## Abrir no computador

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`. Não há etapa de montagem nem dependências. `npm test` roda os testes (Node 22 ou mais novo).

## Publicar no GitHub Pages

1. Crie um repositório e envie todos os arquivos desta pasta.
2. No GitHub, abra **Settings**, depois **Pages**.
3. Em **Branch**, escolha `main` e a pasta `/ (root)`. Salve.
4. Em alguns minutos o app abre em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

No celular, abra o link e use “Adicionar à tela de início”. O microfone só funciona em endereço `https`.

Ao mudar qualquer arquivo do app, troque o número em `CACHE`, no começo de `sw.js`.

## Pastas

- `js/`: o app. Veja `documentos/tecnico.md`.
- `estilos/`: `base.css` tem cores, letras, espaços e botões; `telas.css`, as telas; `pecas.css`, os exercícios e o palco.
- `marca/`: logotipos em SVG e PNG com fundo transparente. `node marca/gerar.mjs` refaz os SVGs.
- `identidade.html`: o guia da marca. As artes para redes ficam em `identidade/redes.html`.
- `documentos/`: parte técnica e relatório da reformulação.
- `testes/`: testes automáticos.

As letras dos hinos são de tradutores mortos há mais de 70 anos. “Aleluia, canto a Ti” foi escrita para este app. As fontes Gabarito e Figtree têm licença aberta (OFL), incluída em `fontes/`.
