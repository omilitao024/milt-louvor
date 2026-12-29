# Relatório da reformulação

## O que mudou

**Marca.** Símbolo novo: a palheta com a onda em M e o ponto terracota. Paleta nova, Gabarito no lugar da Quicksand, 25 arquivos de logotipo em SVG e PNG transparente, guia com usos corretos, componentes e artes para redes.

**Estrutura.** Cinco áreas: Início, Aprender, Músicas, Praticar e Meu progresso. No computador, o menu vai para a lateral.

**Início.** Saudação, próxima aula em destaque, meta do dia, avanço em violão e canto, música recomendada e atalhos.

**Aprender.** Violão com 10 módulos e 19 aulas, canto com 9 módulos e 14 aulas, e “Fazer música”, que junta os dois em três músicas completas (14 aulas). Toda aula tem objetivo, explicação ou demonstração, exercício, confirmação e próxima etapa.

**Músicas.** Página própria para cada uma: nível, duração, tom, capotraste, acordes que faltam, ritmo, letra e cifra, três modos e o estado de cada frase. Filtros por nível e por “toco com o que sei”.

**Palco.** Mapa das frases, repetição de uma frase só, velocidade em porcentagem, aviso do acorde seguinte.

**Praticar.** Doze ferramentas. Novas: segurar a nota, treino de ouvido, pulso firme, faixa de voz e bater para achar a velocidade.

**Meu progresso.** Tempo real de treino, calendário, sequência, gráficos de violão e canto, metas, músicas aprendidas e dez conquistas.

**Base.** Tema claro e escuro, estilos separados por função, contas de progresso separadas das telas.

## O que foi preservado

- Detecção de nota, reconhecimento de acorde e alinhamento da frase: os cálculos não foram alterados.
- Afinador, metrônomo, correção corda por corda e por batida, contagem de trocas, medida da voz.
- Os três hinos, o ajuste de tom à voz e o capotraste.
- Envio de gravação pronta quando o microfone não abre, inclusive em outro tom.
- Gravação no Claude e no navegador, uso sem internet, retorno à mesma aula depois de liberar o microfone.
- Progresso de quem já usava: aulas que foram divididas continuam feitas.

## Problemas encontrados e corrigidos

- O app dava nota mesmo quando só havia barulho. Agora diz que não ouviu bem.
- Concluir aula dependia só de um toque, sem confirmação.
- Exercícios só apareciam dentro das aulas; repetir um deles exigia voltar à aula certa.
- Tocar e cantar eram trilhas que não se encontravam até o fim do curso.
- Não havia tempo de treino, só dias.
- Botões estreitos e cifras claras demais no palco.
- Erro de microfone tinha uma mensagem só para causas diferentes.

## Limites atuais

- Os testes usam voz e violão sintéticos. Falta testar com pessoas e instrumentos reais, em ambientes comuns.
- O reconhecimento confere acordes e trocas; ele não avalia ritmo da batida nem posição da mão.
- No modo Juntos o microfone fica desligado: voz e violão ao mesmo tempo confundem a leitura.
- Dentro do aplicativo do Claude no celular o microfone não abre. No navegador, sim.
- Quatro músicas. As mais conhecidas de hoje exigem licença.

## Próximas melhorias

1. Testar com cinco iniciantes e ajustar os limites de `confianca.js` com gravações reais, feitas com permissão.
2. Mais hinos em domínio público, começando por três acordes.
3. Avaliar o ritmo da mão direita.
4. Vídeos curtos para postura e troca de acordes.
5. Copiar o progresso de um aparelho para outro fora do Claude.
6. Licença para músicas de louvor atuais.
