// O curso. Trilha > módulo > aula > passo. Cada passo é uma tela: título (t), textos e listas (c), desenho (imagem) e
// peça interativa (peca). Toda aula tem objetivo, explicação, demonstração, exercício e confirmação (confirma).
// Em c: texto solto é parágrafo; { ol } é passo a passo; { ul } é lista; { dica } é um aviso destacado.
// Em confirma: pergunta é o que a pessoa responde; mede diz qual resultado medido pelo app conta (ver progresso.js).
const VIOLAO = [
  { nome: 'Conhecendo o instrumento', aulas: [
    { id: 'v1', nome: 'As partes do violão', min: 8, objetivo: 'Saber o nome de cada parte e entender de onde sai o som.',
      confirma: { mede: { quiz: 'partes' }, pergunta: 'Você aponta o braço, a boca e as tarraxas sem consultar?' }, passos: [
      { t: 'O que você precisa', c: ['Um violão, quinze minutos por dia e paciência com os dedos. Nada de palheta por enquanto: a mão basta.',
        { ul: ['Violão de nylon é mais macio e dói menos no começo. O de aço funciona igual, só cansa mais.', 'Corte curto as unhas da mão que aperta as cordas.', 'Sente numa cadeira firme e sem braços.'] }] },
      { t: 'As partes', imagem: 'violao', c: ['A corda solta soa inteira. Quando você aperta uma casa, ela fica mais curta e o som sobe. Tudo no violão é isso.'] },
      { t: 'Confira o que ficou', peca: 'quiz', props: { chave: 'partes', perguntas: [
        ['Onde você gira para afinar?', ['Nas tarraxas', 'No cavalete', 'Na boca'], 0], ['O que acontece quando você aperta uma casa?', ['O som fica mais grave', 'O som fica mais agudo', 'O som some'], 1],
        ['Como se chama o ferrinho que separa as casas?', ['Corda', 'Traste', 'Tarraxa'], 1], ['Por onde o som sai do corpo do violão?', ['Pela boca', 'Pelo braço', 'Pelas tarraxas'], 0]] } }] },
    { id: 'vdedos', nome: 'Os números dos dedos', min: 5, herda: 'v1', objetivo: 'Ligar cada número ao dedo certo, para ler qualquer desenho de acorde.',
      confirma: { mede: { quiz: 'dedos' }, pergunta: 'Você mexe o dedo certo ao ouvir o número?' }, passos: [
      { t: 'Um número para cada dedo', imagem: 'mao', c: ['Todo desenho de acorde usa estes números. O polegar não tem número: ele fica atrás do braço, apoiando.'] },
      { t: 'Mexa um de cada vez', c: ['Apoie a mão na mesa. Diga “um, dois, três, quatro” e levante só o dedo daquele número. Depois faça fora de ordem. O 3 e o 4 são teimosos em todo mundo.'] },
      { t: 'Confira o que ficou', peca: 'quiz', props: { chave: 'dedos', perguntas: [
        ['Qual é o dedo 2?', ['Indicador', 'Médio', 'Anelar'], 1], ['Qual é o dedo 1?', ['Polegar', 'Indicador', 'Mínimo'], 1], ['E o anelar?', ['Dedo 3', 'Dedo 4', 'Dedo 2'], 0], ['Onde fica o polegar?', ['Na 6ª corda', 'Atrás do braço', 'Ao lado do dedo 4'], 1]] } }] }] },
  { nome: 'Postura', aulas: [
    { id: 'vpost', nome: 'Como segurar', min: 6, herda: 'v1', objetivo: 'Segurar o violão sem esforço, com a mão do braço livre.', confirma: { pergunta: 'O violão ficou parado quando você soltou a mão do braço?' }, passos: [
      { t: 'O corpo segura, a mão não', imagem: 'postura', c: ['Quem segura o violão são a coxa, o peito e o antebraço. A mão que aperta as cordas precisa ficar livre para andar.'] },
      { t: 'Monte a posição', peca: 'lista', props: { itens: ['Apoiei a curva do violão na coxa.', 'Encostei o fundo no peito, com o braço do violão um pouco para cima.', 'Passei o braço por cima do corpo e a mão caiu perto da boca.', 'Pus o polegar da outra mão atrás do braço, sem abraçar com força.', 'Soltei a mão do braço por cinco segundos e o violão não caiu.'] }, c: ['Marque cada ponto depois de fazer.'] },
      { t: 'Sinais de alerta', c: [{ ul: ['Ombro subindo: solte o ar e deixe cair.', 'Punho muito dobrado: traga o cotovelo para perto do corpo.', 'Pescoço torto para ver as cordas: incline o violão, e não a cabeça.'] }, { dica: 'Dor no punho não é normal. Pare, ajeite a posição e volte depois.' }] }] }] },
  { nome: 'Nomes das cordas', aulas: [
    { id: 'vcord', nome: 'As seis cordas', min: 6, herda: 'v1', objetivo: 'Dizer o número e o nome de cada corda sem contar nos dedos.', confirma: { mede: { quiz: 'cordas' }, pergunta: 'Você acha a corda lá sem contar?' }, passos: [
      { t: 'De baixo para cima', peca: 'cordas', c: ['Conta-se de baixo para cima: a 1ª é a mais fina, perto do chão. A 6ª é a mais grossa, perto do seu queixo. Toque em cada uma e repita o nome.'] },
      { t: 'Um jeito de lembrar', c: ['Da 6ª para a 1ª: mi, lá, ré, sol, si, mi. A primeira e a última têm o mesmo nome, uma grave e outra aguda.'] },
      { t: 'Ache a corda', peca: 'acheCorda', c: ['O app pede uma corda e você toca nela.'] }] }] },
  { nome: 'Afinação', aulas: [
    { id: 'v2', nome: 'Afine antes de tocar', min: 10, objetivo: 'Deixar as seis cordas no ponto certo com o afinador.', confirma: { mede: { recorde: 'afinador', texto: 'O afinador confirmou as seis cordas.' }, pergunta: 'As seis cordas chegaram ao centro?' }, passos: [
      { t: 'Por que afinar todo dia', imagem: 'tarraxa', c: ['A corda cede com o calor, com o frio e com o uso. Violão desafinado faz o acorde certo soar errado, e você acha que a culpa é sua. Afinar é sempre o primeiro minuto do treino.'] },
      { t: 'Afine as seis cordas', peca: 'afinador', c: [{ ol: ['Toque a corda uma vez e deixe soar.', 'Gire a tarraxa daquela corda bem pouco.', 'Toque de novo e olhe o ponteiro. Pare quando ficar no centro.'] }] },
      { t: 'Se a corda não chega', c: [{ ul: ['Siga a corda com o dedo até a tarraxa dela, para não girar a errada.', 'Se o som sobe demais, pare: volte um pouco e suba devagar. Corda apertada demais arrebenta.', 'Corda nova desafina muito nos primeiros dias. É normal.'] }] }] }] },
  { nome: 'Primeiros movimentos', aulas: [
    { id: 'v3', nome: 'A mão que faz o som', min: 10, objetivo: 'Descer o polegar pelas seis cordas no tempo da contagem.', confirma: { mede: { recorde: 'pulso', texto: 'O app mediu seu tempo e ele ficou firme.' }, pergunta: 'Você desceu o polegar em quatro contagens seguidas sem se perder?' }, passos: [
      { t: 'Passe o polegar', imagem: 'batida', c: [{ ol: ['Ponha o polegar na 6ª corda, perto da boca do violão.', 'Desça até a 1ª num movimento só, como quem limpa farelo da mesa.', 'O movimento vem do pulso solto, e não do braço inteiro.'] }, 'Todas as cordas soltas juntas não formam um acorde bonito. Tudo bem: agora só interessa o movimento.'] },
      { t: 'Conte até quatro', peca: 'metronomo', props: { bpm: 60 }, c: ['Quase toda música anda em grupos de quatro. Ligue a marcação, conte “um, dois, três, quatro” e desça o polegar em cada número.'] },
      { t: 'O tempo dentro de você', peca: 'pulso', c: ['Deixe o violão de lado um instante. Toque na tela junto com a marcação. No meio do caminho o som para e você continua sozinho.'] }] }] },
  { nome: 'Primeiros acordes', aulas: [
    { id: 'v4', nome: 'Mi menor', min: 15, objetivo: 'Montar o Mi menor com as seis cordas soando limpas.', confirma: { mede: { acorde: 'Em' }, pergunta: 'As seis cordas soaram sem abafar?' }, passos: [
      { t: 'Como ler o desenho', peca: 'diagrama', props: { nome: 'Em' }, c: ['Acorde é um grupo de notas tocadas juntas. O desenho é o braço do violão em pé, de frente para você.', { ul: ['Linhas em pé são as cordas. A mais grossa é a 6ª.', 'Bolinha com número é o dedo e a casa. Cada dedo tem sua cor.', 'Bolinha vazia em cima é corda solta. O x é corda que não se toca.'] }] },
      { t: 'Perto do traste', imagem: 'traste', c: ['Aperte com a pontinha do dedo, colado no ferro, mas não em cima dele. Assim sai limpo com metade da força.'] },
      { t: 'Monte o Mi menor', peca: 'acorde', props: { nome: 'Em' }, c: ['Só dois dedos, um embaixo do outro.'] },
      { t: 'Se saiu abafado', c: [{ ul: ['Curve os dedos, como se segurasse uma laranja.', 'Chegue mais perto do traste.', 'Abaixe o polegar atrás do braço.'] }, { dica: 'A ponta dos dedos dói nas primeiras semanas e depois passa. Se doer forte, pare e volte amanhã.' }] }] },
    { id: 'v6', nome: 'Sol maior', min: 15, objetivo: 'Montar o Sol maior, o acorde mais cheio do curso.', confirma: { mede: { acorde: 'G' }, pergunta: 'As seis cordas soaram sem abafar?' }, passos: [
      { t: 'A mão abre', peca: 'diagrama', props: { nome: 'G' }, c: ['As seis cordas soam. Ponha primeiro o dedo 1, depois o 2 e por último o 3, lá embaixo.'] },
      { t: 'Monte o Sol maior', peca: 'acorde', props: { nome: 'G' }, c: ['Se o dedo 3 não alcança, traga o cotovelo para a frente: a mão gira e ganha espaço.'] }] },
    { id: 'v5', nome: 'Ré maior', min: 15, objetivo: 'Montar o Ré maior e bater só nas quatro cordas dele.', confirma: { mede: { acorde: 'D' }, pergunta: 'As quatro cordas soaram e as duas grossas ficaram quietas?' }, passos: [
      { t: 'Um triângulo', peca: 'diagrama', props: { nome: 'D' }, c: ['Os três dedos formam um triângulo. As duas cordas grossas têm um x: ficam de fora.'] },
      { t: 'Monte o Ré maior', peca: 'acorde', props: { nome: 'D' }, c: ['Comece a batida na 4ª corda.'] }] },
    { id: 'v7', nome: 'Dó maior', min: 15, objetivo: 'Montar o Dó maior com o dedo 1 em pé.', confirma: { mede: { acorde: 'C' }, pergunta: 'A 1ª corda soou, sem o dedo 1 encostar nela?' }, passos: [
      { t: 'Uma escadinha', peca: 'diagrama', props: { nome: 'C' }, c: ['Dedo 3, dedo 2, dedo 1, descendo. Comece a batida na 5ª corda.'] },
      { t: 'Monte o Dó maior', peca: 'acorde', props: { nome: 'C' }, c: ['O dedo 1 costuma deitar e abafar a 1ª corda. Deixe-o quase na vertical e toque a 1ª sozinha para conferir.'] }] }] },
  { nome: 'Troca de acordes', aulas: [
    { id: 'vt1', nome: 'Mi menor e Sol', min: 10, herda: 'v6', objetivo: 'Trocar de Mi menor para Sol sem olhar para o desenho.', confirma: { mede: { troca: ['Em', 'G'], meta: 15 }, pergunta: 'Você trocou pelo menos quinze vezes em um minuto?' }, passos: [
      { t: 'Trocar sem olhar', imagem: 'troca', de: 'Em', para: 'G', c: [{ ol: ['Monte o Mi menor e toque uma vez.', 'Afrouxe os dedos sem tirar a mão do braço.', 'Imagine o Sol e leve os dedos juntos.', 'Toque uma vez. Volte.'] }, 'Devagar e certo ensina a mão. Rápido e errado também ensina, só que o erro.'] },
      { t: 'Um minuto de trocas', peca: 'troca', props: { de: 'Em', para: 'G', meta: 15 }, c: ['Troque quantas vezes conseguir. Faça todo dia e veja o número subir.'] }] },
    { id: 'vt2', nome: 'Sol e Ré', min: 10, herda: 'v6', objetivo: 'Usar o dedo 3 como guia entre os dois acordes.', confirma: { mede: { troca: ['G', 'D'], meta: 15 }, pergunta: 'Você trocou pelo menos quinze vezes em um minuto?' }, passos: [
      { t: 'O dedo 3 anda uma corda', imagem: 'troca', de: 'G', para: 'D', c: ['O dedo 3 sai da casa 3 da 1ª corda e vai para a casa 3 da 2ª. Ele anda só uma corda: use-o como guia.'] },
      { t: 'Um minuto de trocas', peca: 'troca', props: { de: 'G', para: 'D', meta: 15 } }] },
    { id: 'vt3', nome: 'Sol, Dó e Ré', min: 15, herda: 'v7', objetivo: 'Passar pelos três acordes que tocam a maioria dos hinos.', confirma: { mede: { troca: ['G', 'C'], meta: 12 }, pergunta: 'Você passou pelos três sem parar para pensar?' }, passos: [
      { t: 'Sol e Dó', peca: 'troca', props: { de: 'G', para: 'C', meta: 12 }, c: ['O desenho das cordas grossas é quase o mesmo, uma corda para baixo, mas com outros dedos: 3 e 2 no lugar de 2 e 1. Leve primeiro o dedo 3 e os outros se encaixam.'] },
      { t: 'Dó e Ré', peca: 'troca', props: { de: 'C', para: 'D', meta: 10 }, c: ['Esta é a troca mais chata das três. Dez trocas em um minuto já está ótimo por agora.'] }] },
    { id: 'v8', nome: 'Trocar sem parar o tempo', min: 15, objetivo: 'Manter a batida andando enquanto a outra mão troca.', confirma: { mede: { nota: 'treino-G-C-D-G', min: 70 }, pergunta: 'Você fez o treino inteiro sem parar?' }, passos: [
      { t: 'A mão que bate não espera', imagem: 'compasso', c: ['Quem está começando para a música para montar o acorde. O segredo é o contrário: a batida continua, e o acorde chega como der. Se faltar um dedo, toque assim mesmo e arrume no próximo.'] },
      { t: 'Sol, Dó, Ré, Sol', peca: 'palco', props: { treino: { acordes: ['G', 'C', 'D', 'G'], vezes: 3, bpm: 56 } }, botao: 'Abrir o treino', c: ['Uma batida em cada troca, quatro tempos para montar o próximo. Ligue o Corrigir e o app diz qual acorde escapou.', 'É comum levar algumas semanas até aqui. Fique nesta aula o tempo que precisar.'] }] }] },
  { nome: 'Ritmos', aulas: [
    { id: 'vr1', nome: 'Uma batida por tempo', min: 10, herda: 'v4', objetivo: 'Bater uma vez em cada tempo, sempre com a mesma força.', confirma: { pergunta: 'A batida saiu igual do começo ao fim?' }, passos: [
      { t: 'Quatro passos iguais', imagem: 'compasso', c: ['Cada número da contagem é uma batida para baixo. O “um” pode ser um pouquinho mais forte.'] },
      { t: 'Toque junto', peca: 'metronomo', props: { bpm: 60, batida: 'marcada', acorde: 'Em' }, c: ['O app toca o Mi menor. Toque junto, um movimento para baixo em cada número.'] }] },
    { id: 'v10', nome: 'Baixo e cima', min: 15, objetivo: 'Aprender o ritmo que serve para quase toda música de louvor.', confirma: { mede: { nota: 'treino-G-D-C-G', min: 70 }, pergunta: 'A mão continuou andando, mesmo quando passou sem tocar?' }, passos: [
      { t: 'A mão é um pêndulo', peca: 'metronomo', props: { bpm: 56, batida: 'completa', acorde: 'G' }, c: ['A mão desce em cada número e sobe em cada “e”, sem parar. Às vezes ela passa sem encostar nas cordas.', 'Fale junto: baixo, baixo, cima… cima, baixo, cima.'] },
      { t: 'Para cima é mais leve', imagem: 'batida', c: ['Quando a mão sobe, encoste só nas três ou quatro cordas finas. Se prender, deixe o polegar mais solto e incline a mão.'] },
      { t: 'Com a troca', peca: 'palco', props: { treino: { acordes: ['G', 'D', 'C', 'G'], vezes: 3, bpm: 56 }, batida: 'completa' }, botao: 'Abrir o treino', c: ['O último “cima” pode sair com as cordas soltas, enquanto a mão troca de acorde. Ninguém percebe.'] }] }] },
  { nome: 'Primeiras músicas', aulas: [
    { id: 'v9', nome: 'Mais perto quero estar', min: 20, objetivo: 'Acompanhar um hino inteiro com três acordes.', confirma: { mede: { musica: ['perto', 'violao'] }, pergunta: 'Você tocou a estrofe até o fim sem parar?' }, passos: [
      { t: 'Um hino de três acordes', imagem: 'compasso', c: ['A igreja canta este hino há mais de um século. É lento e troca quase sempre no “um”.', { ol: ['Ouça a estrofe uma vez, seguindo os acordes com os olhos.', 'Toque uma batida em cada troca.', 'Ligue o Corrigir e veja quais trocas arrumar.'] }] },
      { t: 'Toque a primeira estrofe', peca: 'palco', props: { id: 'perto', modo: 'violao', devagar: .85 }, botao: 'Abrir a música', c: ['Se o acorde não chega a tempo, diminua a velocidade. Tocar devagar é tocar.'] }] }] },
  { nome: 'Execução completa', aulas: [
    { id: 'v11', nome: 'Foi na cruz, com ritmo', min: 20, objetivo: 'Tocar uma música do começo ao fim com batida cheia.', confirma: { mede: { musica: ['cruz', 'violao'] }, pergunta: 'Você tocou a música toda com ritmo?' }, passos: [
      { t: 'A letra começa antes', imagem: 'compasso', c: ['Os mesmos três acordes, um pouco mais rápida. A letra começa antes do “um”: espere, e bata em “ce-go” e em “cruz”.'] },
      { t: 'Toque com ritmo', peca: 'palco', props: { id: 'cruz', modo: 'violao', devagar: .85, batida: 'marcada' }, botao: 'Abrir a música', c: ['Comece com uma batida por tempo. Quando ficar fácil, mude em Ajustar para “Baixo e cima”.'] }] },
    { id: 'v12', nome: 'Santo, Santo, Santo', min: 20, objetivo: 'Juntar os quatro acordes do curso numa música só.', confirma: { mede: { musica: ['santo', 'violao'] }, pergunta: 'Você passou pelos quatro acordes sem parar?' }, passos: [
      { t: 'Trocas mais rápidas', imagem: 'troca', de: 'Em', para: 'D', c: ['Aqui alguns acordes duram só dois tempos. Treine antes a passagem de Mi menor para Ré, que ainda não tinha aparecido.'] },
      { t: 'Toque a música', peca: 'palco', props: { id: 'santo', modo: 'violao', devagar: .75 }, botao: 'Abrir a música', c: ['Comece bem devagar. Quando fechar uma estrofe sem parar, suba a velocidade de quatro em quatro.'] }] }] }];

const CANTO = [
  { nome: 'Respiração', aulas: [
    { id: 'c2', nome: 'Respirar para cantar', min: 8, objetivo: 'Soltar o ar devagar e igual, controlando com a barriga.', confirma: { pergunta: 'O “sss” saiu igual do começo ao fim?' }, passos: [
      { t: 'Cantar se aprende', c: ['Afinação se treina. Quem diz “eu não nasci para cantar” quase sempre só não teve quem mostrasse a diferença entre a nota que ouviu e a nota que cantou. É isso que este app faz.'] },
      { t: 'Ar na barriga', imagem: 'respira', c: [{ ol: ['Ponha uma mão no peito e outra na barriga.', 'Puxe o ar. A mão da barriga vai para a frente, a do peito quase não se mexe.', 'Solte devagar.'] }, 'Se for difícil, deite de costas: deitado, o corpo já respira assim.'] },
      { t: 'Solte em “sss”', peca: 'respirar', props: { entra: 4, segura: 2, solta: 8, vezes: 4 }, c: ['O “sss” precisa sair igual, como pneu vazando. Quem controla é a barriga, e não a garganta.'] },
      { t: 'Um pouco mais longo', peca: 'respirar', props: { entra: 4, segura: 2, solta: 12, vezes: 3 }, c: ['Doze segundos. Se faltar ar, comece soltando menos.'] }] }] },
  { nome: 'Postura vocal', aulas: [
    { id: 'c1', nome: 'Corpo solto, voz solta', min: 6, objetivo: 'Deixar o corpo pronto para cantar sem apertar a garganta.', confirma: { pergunta: 'Ombros, queixo e joelhos ficaram soltos?' }, passos: [
      { t: 'O corpo é a caixa do violão', imagem: 'corpo', c: ['Sua voz nasce na garganta e cresce no corpo. Corpo duro abafa o som, do mesmo jeito que a mão abafa a corda.'] },
      { t: 'Arrume o corpo', peca: 'lista', props: { itens: ['Pés na largura dos ombros.', 'Joelhos soltos, sem travar.', 'Ombros caídos.', 'Olhar para a frente, queixo nem para cima nem para baixo.', 'Abri e fechei a boca devagar, para soltar o rosto.'] } },
      { t: 'Três cuidados', c: [{ ul: ['Beba água ao longo do dia, e não só na hora de cantar.', 'Cantar não pode doer. Se arranhar, pare.', 'Dez minutos por dia valem mais que uma hora no sábado.'] }, { dica: 'Rouquidão que dura mais de duas semanas pede médico.' }] }] },
    { id: 'c3', nome: 'Aquecimento', min: 8, objetivo: 'Acordar a voz antes de cantar.', confirma: { pergunta: 'A voz ficou mais solta do que no começo?' }, passos: [
      { t: 'Por que aquecer', imagem: 'altura', c: ['Voz fria é como perna fria antes de correr. Comece leve, no meio da voz, e só depois vá para o grave e o agudo.'] },
      { t: 'Acorde a voz', peca: 'aquecer' }] }] },
  { nome: 'Reconhecimento de notas', aulas: [
    { id: 'cr1', nome: 'Subiu ou desceu?', min: 6, objetivo: 'Perceber se a segunda nota é mais aguda, mais grave ou igual.', confirma: { mede: { recorde: 'ouvido-direcao', texto: 'Você acertou pelo menos seis de oito.' }, pergunta: 'Você ouviu a diferença na maioria das vezes?' }, passos: [
      { t: 'Grave e agudo', imagem: 'altura', c: ['Grave é o som grosso, de trovão. Agudo é o som fino, de passarinho. Na música, dizemos que a nota sobe quando vai para o agudo e desce quando vai para o grave. Não tem nada a ver com volume.'] },
      { t: 'Ouça as duas', peca: 'ouvido', props: { modo: 'direcao' }, c: ['O app toca duas notas. Cante as duas em silêncio, dentro da cabeça, antes de responder.'] }] }] },
  { nome: 'Percepção musical', aulas: [
    { id: 'cp1', nome: 'Degrau ou salto?', min: 6, objetivo: 'Medir de ouvido a distância entre duas notas.', confirma: { mede: { recorde: 'ouvido-distancia', texto: 'Você acertou pelo menos seis de oito.' }, pergunta: 'Você ouviu a diferença na maioria das vezes?' }, passos: [
      { t: 'Melodia é caminho', imagem: 'degrau', c: ['Às vezes a melodia anda de degrau em degrau, com notas vizinhas. Às vezes ela salta. Saber qual dos dois vem agora evita a maioria dos tropeços.'] },
      { t: 'Vizinha ou longe', peca: 'ouvido', props: { modo: 'distancia' } }] },
    { id: 'cp2', nome: 'Sinta o pulso', min: 6, objetivo: 'Manter o tempo sozinho, mesmo quando a marcação para.', confirma: { mede: { recorde: 'pulso', texto: 'O app mediu seu tempo e ele ficou firme.' }, pergunta: 'Você continuou no tempo quando o som parou?' }, passos: [
      { t: 'O coração da música', imagem: 'compasso', c: ['Pulso é aquilo que faz o pé bater sozinho. Quem canta sem pulso corre nas partes fáceis e atrasa nas difíceis.'] },
      { t: 'Toque com o pulso', peca: 'pulso', c: ['Toque na tela junto com a marcação. No meio do caminho o som para e você continua.'] }] }] },
  { nome: 'Afinação', aulas: [
    { id: 'c4', nome: 'Acertar uma nota', min: 10, objetivo: 'Ouvir uma nota e colocar a voz em cima dela.', confirma: { mede: { recorde: 'nota', texto: 'O app ouviu você acertar as cinco notas.' }, pergunta: 'Você encontrou a nota e segurou?' }, passos: [
      { t: 'Ouvir vem antes', imagem: 'altura', c: ['Toque a nota e não cante ainda. Ouça até o fim e imagine a sua voz fazendo aquele som. Só então cante.', { dica: 'Tape um ouvido com o dedo: você se escuta muito melhor.' }] },
      { t: 'Cante e veja onde caiu', peca: 'nota', props: { graus: [0, 2, -2, 3, 0] }, c: ['A bolinha é a sua voz. Escorregue para cima ou para baixo até entrar na faixa, e segure. São cinco notas.'] },
      { t: 'Se não acertou', c: ['Volte um passo e escorregue bem devagar, como uma sirene. O ouvido reconhece o encaixe: o som para de “brigar”. Isso leva dias, e é o treino mais importante do curso.'] }] },
    { id: 'c6', nome: 'Dó, ré, mi, fá, sol', min: 12, objetivo: 'Subir e descer cinco notas sem escorregar.', confirma: { mede: { nota: 'escala', min: 70 }, pergunta: 'Você subiu e desceu os cinco degraus?' }, passos: [
      { t: 'Subindo', peca: 'frase', props: { graus: [0, 2, 4, 5, 7], silabas: ['dó', 'ré', 'mi', 'fá', 'sol'], duracoes: [1, 1, 1, 1, 2] }, c: ['Cinco degraus. Aqui eles sobem no seu tom, com os nomes de sempre.'] },
      { t: 'Descendo', peca: 'frase', props: { graus: [7, 5, 4, 2, 0], silabas: ['sol', 'fá', 'mi', 'ré', 'dó'], duracoes: [1, 1, 1, 1, 2] }, c: ['Na descida a voz costuma cair demais. Pense em descer de mansinho, segurando.'] },
      { t: 'Pulando', peca: 'frase', props: { graus: [0, 4, 7, 4, 0], silabas: ['dó', 'mi', 'sol', 'mi', 'dó'], duracoes: [1, 1, 1, 1, 2] }, c: ['Agora sem os degraus do meio. As notas são as mesmas do acorde do violão.'] }] }] },
  { nome: 'Extensão vocal', aulas: [
    { id: 'c5', nome: 'Descubra a sua faixa', min: 8, objetivo: 'Descobrir da nota mais grave à mais aguda que você canta com conforto.', confirma: { mede: { voz: true }, pergunta: 'Você cantou sem forçar nas pontas?' }, passos: [
      { t: 'Cada voz tem uma casa', imagem: 'altura', c: ['Ninguém escolhe a própria faixa, e nenhuma é melhor que a outra. Cantar no tom errado é a causa mais comum de “não consigo”.'] },
      { t: 'Até onde sua voz vai', peca: 'extensao', c: ['O app usa o resultado para mudar o tom das músicas.'] }] }] },
  { nome: 'Controle de voz', aulas: [
    { id: 'cs1', nome: 'Segure a nota', min: 8, objetivo: 'Sustentar uma nota por seis segundos sem subir nem cair.', confirma: { mede: { recorde: 'sustentar', texto: 'O app mediu uma nota firme por seis segundos.' }, pergunta: 'A nota ficou parada até o fim?' }, passos: [
      { t: 'O fim da nota cai', imagem: 'firme', c: ['Quando o ar acaba, a nota desce. O segredo é gastar o mesmo tanto de ar do começo ao fim, como no “sss”.'] },
      { t: 'Seis segundos', peca: 'sustentar', c: ['Cante “ô” e mantenha a linha reta. Tremer um pouquinho é natural.'] }] },
    { id: 'c7', nome: 'Boca aberta, palavra clara', min: 10, objetivo: 'Trocar de vogal sem sair da nota.', confirma: { mede: { nota: 'escala', min: 70 }, pergunta: 'A altura ficou igual nas cinco vogais?' }, passos: [
      { t: 'A nota mora na vogal', imagem: 'vogais', c: ['Ninguém segura um “t”. Você canta a vogal, e a consoante só abre e fecha a porta. Em “cruz”, segure o “u” e deixe o “z” para o último instante.'] },
      { t: 'Cinco vogais, uma nota', peca: 'frase', props: { graus: [2, 2, 2, 2, 2], silabas: ['mi', 'mê', 'má', 'mô', 'mu'], duracoes: [1, 1, 1, 1, 2] }, c: ['A boca muda e a altura não. Repare em qual vogal você escapa.'] },
      { t: 'Aleluia', peca: 'frase', props: { graus: [0, 4, 5, 4, 2, 0], silabas: ['a', 'le', 'lu', 'ia,', 'a', 'mém'], duracoes: [1, 1, 1, 1, 1, 3] }, c: ['Abra o “a” com dois dedos de altura na boca.'] }] }] },
  { nome: 'Interpretação', aulas: [
    { id: 'c8', nome: 'Diga o que você canta', min: 15, objetivo: 'Cantar cada frase inteira, com sentido e sem quebrar palavra.', confirma: { mede: { frases: 'perto', quantas: 4 }, pergunta: 'Você respirou entre as frases, e não no meio delas?' }, passos: [
      { t: 'Pense no que está cantando', c: ['“Mais perto quero estar, meu Deus, de Ti.” É uma oração. Antes de cantar, diga essa frase como você diria a Deus. A voz muda quando a letra é verdade.'] },
      { t: 'Como aprender uma música', imagem: 'firme', c: [{ ol: ['Leia a frase em voz alta.', 'Ouça a melodia.', 'Cante e veja a correção.', 'Só passe adiante com sete em cada dez notas certas.'] }] },
      { t: 'Primeira frase', peca: 'frase', props: { musica: 'perto', linha: 0 } }, { t: 'Segunda frase', peca: 'frase', props: { musica: 'perto', linha: 1 } },
      { t: 'Terceira frase', peca: 'frase', props: { musica: 'perto', linha: 2 }, c: ['A melodia é a mesma da primeira.'] }, { t: 'Quarta frase', peca: 'frase', props: { musica: 'perto', linha: 3 } },
      { t: 'O refrão sobe', peca: 'frase', props: { musica: 'perto', linha: 4 }, c: ['Aqui estão as notas mais altas. Abra mais a boca e solte mais ar, sem empurrar com a garganta.'] },
      { t: 'E volta', peca: 'frase', props: { musica: 'perto', linha: 5 } }] }] },
  { nome: 'Canto acompanhado', aulas: [
    { id: 'c9', nome: 'Mais perto quero estar', min: 15, objetivo: 'Cantar um hino com o violão do app acompanhando.', confirma: { mede: { musica: ['perto', 'canto'] }, pergunta: 'Você cantou a estrofe até o fim?' }, passos: [
      { t: 'Escute o violão', imagem: 'encontro', c: ['O violão dá o chão e a voz anda por cima. Se você se perder, pare de cantar, escute o acorde e entre na próxima frase.'] },
      { t: 'Cante a música', peca: 'palco', props: { id: 'perto', modo: 'canto', devagar: .9 }, botao: 'Abrir a música', c: ['Primeiro cante junto com a voz-guia. Depois ponha um fone, ligue o Corrigir e veja sílaba por sílaba.'] }] },
    { id: 'c10', nome: 'Foi na cruz', min: 15, objetivo: 'Cantar uma letra mais cheia sem perder o fôlego.', confirma: { mede: { musica: ['cruz', 'canto'] }, pergunta: 'O ar deu até o fim de cada frase?' }, passos: [
      { t: 'Mais palavras, menos fôlego', imagem: 'respira', c: ['A melodia cabe numa faixa pequena, mas a letra corre. Respire nas vírgulas: “Foi na cruz, foi na cruz” vai num ar só.'] },
      { t: 'O refrão', peca: 'frase', props: { musica: 'cruz', linha: 4 } },
      { t: 'Cante a música', peca: 'palco', props: { id: 'cruz', modo: 'canto', devagar: .9 }, botao: 'Abrir a música' }] }] }];

// Fazer música: cada módulo é uma música, e cada etapa trabalha uma mão, a voz ou as duas juntas.
const JUNTOS = [
  { nome: 'Aleluia, canto a Ti', musica: 'aleluia', pede: ['v6', 'c4'], sobre: 'Dois acordes e uma melodia curta. Sua primeira música completa.', aulas: [
    { id: 'a1', nome: 'O Mi menor da música', via: 'violao', min: 5, objetivo: 'Deixar o Mi menor pronto para a primeira frase.', confirma: { mede: { acorde: 'Em' }, pergunta: 'O Mi menor soou limpo?' }, passos: [
      { t: 'Tudo começa no Mi menor', peca: 'acorde', props: { nome: 'Em' }, c: ['Cada frase desta música começa neste acorde. Toque e deixe soar por quatro tempos.'] }] },
    { id: 'a2', nome: 'A troca para o Sol', via: 'violao', min: 8, objetivo: 'Trocar de Mi menor para Sol a cada quatro tempos.', confirma: { mede: { troca: ['Em', 'G'], meta: 15 }, pergunta: 'A troca saiu sem olhar o desenho?' }, passos: [
      { t: 'O único caminho da música', imagem: 'troca', de: 'Em', para: 'G', c: ['A música inteira é isto: Mi menor, Sol, Mi menor, Sol. Aprendeu esta troca, aprendeu o violão dela.'] },
      { t: 'Um minuto de trocas', peca: 'troca', props: { de: 'Em', para: 'G', meta: 15 } }] },
    { id: 'a3', nome: 'O ritmo', via: 'violao', min: 8, objetivo: 'Bater uma vez por tempo enquanto troca de acorde.', confirma: { mede: { nota: 'treino-Em-G-Em-G', min: 70 }, pergunta: 'A batida continuou durante as trocas?' }, passos: [
      { t: 'Quatro em cada acorde', imagem: 'compasso', c: ['Quatro batidas no Mi menor, quatro no Sol. Na quarta, a mão já pode ir saindo.'] },
      { t: 'Toque no tempo', peca: 'palco', props: { treino: { acordes: ['Em', 'G', 'Em', 'G'], vezes: 3, bpm: 56 }, batida: 'marcada' }, botao: 'Abrir o treino' }] },
    { id: 'a4', nome: 'A primeira frase', via: 'canto', min: 8, objetivo: 'Cantar “Aleluia, aleluia” afinado.', confirma: { mede: { frases: 'aleluia', quantas: 2 }, pergunta: 'As notas caíram no lugar?' }, passos: [
      { t: 'Aleluia, aleluia', peca: 'frase', props: { musica: 'aleluia', linha: 0 }, c: ['Largue o violão. Agora é só a voz: ela desce no primeiro “aleluia” e sobe no segundo.'] },
      { t: 'A resposta', peca: 'frase', props: { musica: 'aleluia', linha: 1 } }] },
    { id: 'a5', nome: 'Violão e voz', via: 'juntos', min: 10, objetivo: 'Bater uma vez em cada acorde e cantar por cima.', confirma: { pergunta: 'Você cantou uma frase inteira sem parar a mão?' }, passos: [
      { t: 'A mão primeiro', imagem: 'encontro', c: [{ ol: ['Toque a sequência e fale a letra, sem cantar.', 'Toque e cante só “hmm”.', 'Toque e cante a letra.'] }, 'Se travar, simplifique a mão e nunca a voz.'] },
      { t: 'Agora, junto', peca: 'palco', props: { id: 'aleluia', modo: 'juntos', devagar: .8, batida: 'lenta' }, botao: 'Abrir a música' }] },
    { id: 'a6', nome: 'A música inteira', via: 'juntos', min: 10, objetivo: 'Tocar e cantar do começo ao fim.', confirma: { pergunta: 'Você foi até o fim, mesmo com algum erro?' }, passos: [
      { t: 'Sem parar', imagem: 'encontro', c: ['Se errar, continue. Quem ouve percebe a parada, e não o erro. Em Ajustar, desligue a voz-guia: agora é você.'] },
      { t: 'Do começo ao fim', peca: 'palco', props: { id: 'aleluia', modo: 'juntos', parte: 'tudo', batida: 'marcada' }, botao: 'Abrir a música' }] }] },
  { nome: 'Mais perto quero estar', musica: 'perto', pede: ['v7', 'c6', 'a6'], sobre: 'Um hino lento, com três acordes e tempo para pensar.', aulas: [
    { id: 'b1', nome: 'Os acordes do hino', via: 'violao', min: 8, objetivo: 'Conferir o Dó e o Ré antes de entrar na música.', confirma: { mede: { acorde: 'C' }, pergunta: 'O Dó e o Ré soaram limpos?' }, passos: [
      { t: 'O Dó', peca: 'acorde', props: { nome: 'C' }, c: ['A segunda metade da primeira frase cai no Dó.'] }, { t: 'O Ré', peca: 'acorde', props: { nome: 'D' } }] },
    { id: 'b2', nome: 'As trocas', via: 'violao', min: 8, objetivo: 'Ir de Sol para Dó no tempo.', confirma: { mede: { troca: ['G', 'C'], meta: 12 }, pergunta: 'A troca chegou antes do “um”?' }, passos: [
      { t: 'Sol e Dó', imagem: 'troca', de: 'G', para: 'C', c: ['Leve primeiro o dedo 3. Os outros se encaixam.'] }, { t: 'Um minuto de trocas', peca: 'troca', props: { de: 'G', para: 'C', meta: 12 } }] },
    { id: 'b3', nome: 'Frase por frase', via: 'canto', min: 10, objetivo: 'Cantar a estrofe afinada, sem violão.', confirma: { mede: { frases: 'perto', quantas: 3 }, pergunta: 'As notas caíram no lugar?' }, passos: [
      { t: 'Primeira frase', peca: 'frase', props: { musica: 'perto', linha: 0 }, c: ['A melodia desce como quem se ajoelha.'] }, { t: 'Segunda frase', peca: 'frase', props: { musica: 'perto', linha: 1 } }, { t: 'O refrão', peca: 'frase', props: { musica: 'perto', linha: 4 } }] },
    { id: 'j1', nome: 'Tocar e falar a letra', via: 'juntos', min: 10, objetivo: 'Descobrir em qual sílaba cada acorde cai.', confirma: { pergunta: 'Você falou a letra sem parar a mão?' }, passos: [
      { t: 'Por que é difícil', imagem: 'encontro', c: ['São duas tarefas para a mesma cabeça. A saída é deixar uma no automático. A mão precisa tocar a música inteira enquanto você conversa com alguém.'] },
      { t: 'Fale no ritmo', peca: 'palco', props: { id: 'perto', modo: 'juntos', devagar: .75 }, botao: 'Abrir a música', c: ['Toque uma batida em cada troca e só fale a letra, sem cantar.'] }] },
    { id: 'j2', nome: 'Tocar e cantar', via: 'juntos', min: 15, objetivo: 'Tocar e cantar a primeira estrofe.', confirma: { pergunta: 'Você foi até o fim da estrofe?' }, passos: [
      { t: 'Em três camadas', imagem: 'encontro', c: [{ ol: ['Toque e cante só “hmm”.', 'Toque e cante só o refrão.', 'Toque e cante a estrofe inteira.'] }, 'Uma batida por compasso já sustenta uma música.'] },
      { t: 'Agora, junto', peca: 'palco', props: { id: 'perto', modo: 'juntos', devagar: .85 }, botao: 'Abrir a música', c: ['Quando ficar firme, desligue a voz-guia em Ajustar. Depois desligue o violão do app também: aí é só você.'] }] }] },
  { nome: 'Foi na cruz', musica: 'cruz', pede: ['v10', 'c9', 'j2'], sobre: 'Ritmo cheio, letra cheia. Pronta para cantar com alguém.', aulas: [
    { id: 'd1', nome: 'O ritmo cheio', via: 'violao', min: 10, objetivo: 'Tocar a sequência do refrão com “baixo e cima”.', confirma: { mede: { nota: 'treino-G-D-G-C', min: 70 }, pergunta: 'A mão não parou nas trocas?' }, passos: [
      { t: 'Baixo e cima', peca: 'palco', props: { treino: { acordes: ['G', 'D', 'G', 'C'], vezes: 3, bpm: 60 }, batida: 'completa' }, botao: 'Abrir o treino', c: ['Quatro tempos em cada acorde, com a mão sempre andando.'] }] },
    { id: 'd2', nome: 'O refrão', via: 'canto', min: 8, objetivo: 'Cantar o refrão inteiro com dois fôlegos.', confirma: { mede: { frases: 'cruz', quantas: 2 }, pergunta: 'O ar deu até o fim de cada frase?' }, passos: [
      { t: 'Foi na cruz', peca: 'frase', props: { musica: 'cruz', linha: 4 }, c: ['Respire antes de “foi” e só de novo depois de “vi”.'] }, { t: 'A segunda metade', peca: 'frase', props: { musica: 'cruz', linha: 5 } }] },
    { id: 'j3', nome: 'Cante para alguém', via: 'juntos', min: 20, objetivo: 'Tocar e cantar uma música inteira para outra pessoa.', confirma: { pergunta: 'Alguém ouviu você?' }, passos: [
      { t: 'Sua primeira vez', imagem: 'encontro', c: ['Escolha uma pessoa. Pode ser em casa, no culto do lar, por áudio para um amigo.', { ul: ['Afine antes.', 'Respire uma vez, com calma, antes da primeira nota.', 'Comece mais devagar do que parece certo.'] }] },
      { t: 'A música inteira', peca: 'palco', props: { id: 'cruz', modo: 'juntos', parte: 'tudo', batida: 'marcada' }, botao: 'Abrir Foi na cruz', c: ['Todas as estrofes, tocando e cantando.'] },
      { t: 'E depois?', c: ['Com Sol, Ré, Mi menor e Dó você acompanha boa parte do louvor de hoje. Procure a cifra simplificada de “Bondade de Deus”, “Quão grande é o meu Deus” e “Ousado amor”, e use o capotraste para achar o seu tom.'] }] }] }];

const trilha = (nome, chamada, modulos) => ({ nome, chamada, modulos, aulas: modulos.flatMap((m, k) => m.aulas.map(a => ({ ...a, modulo: k }))) });
export const TRILHAS = {
  violao: trilha('Violão', 'Do primeiro toque à música inteira', VIOLAO), canto: trilha('Canto', 'Da respiração ao canto acompanhado', CANTO),
  juntos: trilha('Fazer música', 'Violão e voz, uma música de cada vez', JUNTOS) };
const PORID = new Map(Object.entries(TRILHAS).flatMap(([t, { aulas }]) => aulas.map((a, i) => [a.id, { ...a, trilha: t, i }])));
export const acharAula = id => PORID.get(id);
export const todasAulas = () => [...PORID.values()];
export const proxima = (t, feitas) => TRILHAS[t].aulas.find(a => !feitas[a.id]);
/** Que parte da aula é este passo: explicação, demonstração ou exercício. */
export const MOSTRA = ['diagrama', 'cordas'];
export const tipoDoPasso = p => p.peca && !MOSTRA.includes(p.peca) ? 'Exercício' : p.imagem || p.peca ? 'Demonstração' : 'Explicação';
