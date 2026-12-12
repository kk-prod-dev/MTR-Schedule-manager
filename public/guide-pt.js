(function(){ window.Guide.addLang("pt", {
ui: {
  hint: "Instruções passo a passo para iniciantes: escolha um tema, abra-o e siga os passos por ordem. Todas as imagens usam dados inventados.",
  search: "Procurar uma instrução…",
  none: "Nada encontrado. Experimente outra palavra.",
  steps: "passos",
  min: "min",
  level: ["Para iniciantes", "Nível intermédio", "Avançado"],
  tip: "Dica",
  warn: "Importante",
  startHere: "Comece aqui",
  order: "Ordem sugerida: “Início rápido” → “Ler o painel da estação” → “Deslocar uma viagem” → “Conflitos”. O resto, conforme necessário."
},
g: {
  magic: {
    "title": "MAGIC MTR: mapa, chegadas e associação de conta",
    "lead": "Se o servidor Minecraft tiver MAGIC MTR, a aplicação pode mostrar o mapa geográfico, um painel de chegadas alargado e dados sobre depósitos e comboios.",
    "steps": [
      {
        "t": "Escolha o servidor MTR e verifique o endereço do painel em <b>Definições → MAGIC MTR</b>. Por predefinição é utilizada a porta <code>8088</code> no mesmo anfitrião. Se o endereço for diferente, peça-o ao administrador."
      },
      {
        "t": "Abra o <b>Mapa geográfico</b>. Se necessário, escolha «Abrir no navegador». Por baixo das chegadas habituais da estação está a secção <b>Próximas 24 horas</b>. A ficha da linha apresenta dados de depósitos e comboios quando o servidor os disponibiliza."
      },
      {
        "t": "Os dados públicos estão disponíveis sem início de sessão. Para associar a conta, execute <code>/magic auth</code> no jogo no mesmo servidor e introduza o código de seis dígitos em <b>Definições → MAGIC MTR</b>. Aí pode verificar a permissão de edição e desassociar a conta."
      }
    ]
  },
  start: {
    title: "Início rápido: ligar e abrir o primeiro horário",
    lead: "Precisa de um servidor de Minecraft com o mod Minecraft Transit Railway e o mapa web ativado. A aplicação nunca altera nada no jogo — apenas lê os dados e mostra-os de forma mais prática.",
    steps: [
      { t: "Descubra o endereço do mapa web do seu servidor MTR. Se o servidor correr no seu computador, o endereço já está na lista: <code>http://localhost:8888</code>. Para o servidor de outra pessoa, peça o endereço do mapa ao administrador — tem o aspeto <code>http://endereço:porta</code>." },
      { t: "Abra o separador <b>Definições</b> → bloco <b>Servidores MTR</b>. Escreva o endereço no campo, prima <b>+</b> e escolha o servidor na lista pendente acima.", n: "O endereço localhost:8888 está sempre presente e não pode ser removido. O botão <b>−</b> elimina da lista o endereço selecionado." },
      { t: "Aguarde alguns segundos. Quando a linha de estado mostrar <b>MTR online</b>, as estações e as linhas estão carregadas; depois disso a aplicação atualiza os dados sozinha.", n: "Se aparecer “Sem ligação ao MTR”, consulte a instrução “Se algo não funcionar”." },
      { t: "Abra o separador <b>Horário da estação</b> e comece a escrever o nome de uma estação. Clique na que pretende na lista de sugestões." },
      { t: "Pronto — o painel da estação aparece por baixo do campo. Como lê-lo está explicado na instrução seguinte." }
    ]
  },
  board: {
    title: "Ler o painel da estação",
    lead: "O painel mostra todos os comboios que chegam à estação durante um dia, ordenados por plataforma.",
    steps: [
      { t: "Escolha uma estação no campo de pesquisa. A ☆ ao lado adiciona-a aos favoritos." },
      { t: "Uma <b>linha</b> é uma plataforma, o <b>eixo horizontal</b> é a hora do dia, de 00:00 a 24:00 (no seu fuso horário). Um <b>bloco</b> é um comboio: cor da linha, número e hora de chegada. A marca “agora” indica o momento atual." },
      { t: "O anel à volta de um bloco indica o estado da viagem:" },
      { t: "Passe o rato sobre um bloco para ver uma dica (linha, hora, desvio, conflitos). Um clique no bloco abre a ficha da viagem; um clique no nome da linha abre a ficha da linha." },
      { t: "A barra lateral esquerda tem filtros de plataformas, linhas e tipos de comboio. Aumente ou reduza com os botões <b>+</b>/<b>−</b> ou com <code>Ctrl</code> + roda do rato sobre o painel. “Repor filtros” devolve tudo ao início." },
      { t: "O bloco “Próximas chegadas” lista os comboios mais próximos e atualiza-se sozinho. O ponto verde junto ao campo de pesquisa indica que a atualização automática em direto está ativa.", n: "“+2” junto a uma hora é um atraso em direto comunicado pelo servidor: quantos minutos o comboio está atrasado." }
    ]
  },
  edit: {
    title: "Deslocar uma viagem à mão (arrastar e largar)",
    lead: "Se os comboios se atrapalham uns aos outros, pode arrastar uma viagem e ver logo o resultado. As alterações existem apenas na aplicação — o jogo não é modificado. A fórmula de horário (ver “Linhas e ficha da linha”) ajuda a levar o resultado para o jogo.",
    steps: [
      { t: "Prima o bloco do comboio com o botão esquerdo do rato e arraste-o para a esquerda ou direita. A hora muda e o bloco fica amarelo e tracejado, a indicar “alterado à mão”. Ao arrastar vê o deslocamento em minutos." },
      { t: "A inversão de marcha é tratada por si. Um comboio que chega ao terminal volta atrás — isso é uma “cadeia de inversão”. Ao deslocar uma viagem, toda a cadeia ligada se move com ela; caso contrário o horário desalinharia. Para ver a cadeia use <code>Ctrl</code>+clique num bloco; <code>Esc</code> limpa o destaque." },
      { t: "<code>Shift</code> + arrastar desloca <b>todas</b> as viagens da linha de uma vez (também no sentido inverso)." },
      { t: "<code>Alt</code> + arrastar para cima ou para baixo passa o comboio para outra plataforma." },
      { t: "Mudou de ideias? <code>Ctrl+Z</code> anula, <code>Ctrl+Y</code> repete. O botão “Repor alterações manuais” da barra lateral remove todos os deslocamentos, e “Repor alterações desta linha” na ficha da linha limpa apenas essa linha." },
      { t: "Um clique com o botão direito num bloco abre o menu de ações rápidas: aceitar uma sugestão de conflito, destacar a cadeia, repor as alterações da linha.", n: "O mesmo funciona no diagrama de tráfego — basta arrastar a linha do comboio." }
    ]
  },
  conflicts: {
    title: "Conflitos: como encontrá-los e resolvê-los",
    lead: "Um conflito são dois comboios na mesma plataforma demasiado próximos (ou fisicamente sobrepostos). Os pares de inversão da mesma linha não contam.",
    steps: [
      { t: "Defina o grau de exigência: o cursor <b>Intervalo mínimo para conflito</b> na barra lateral (3 minutos por omissão). Quanto maior, mais conflitos são encontrados." },
      { t: "Identifique o problema. No painel é um anel vermelho à volta de um bloco (a nova interface tem ainda uma lista “Conflitos” à direita com o botão “Resolver tudo”), no diagrama — marcadores vermelhos, e para toda a rede — o separador “Áreas problemáticas”." },
      { t: "Clique com o botão direito num bloco em conflito → “Conflito encontrado — sugestão”: a aplicação indica quantos minutos deslocar a viagem. Prima <b>Aplicar</b>." },
      { t: "Muitos conflitos? No separador “Áreas problemáticas” prima <b>Corrigir por deslocamento</b> numa ficha de estação — a aplicação desloca os comboios posteriores um a um (cada um no máximo 20 minutos)." },
      { t: "Verifique o resultado no painel. Não gostou — prima <code>Ctrl+Z</code>.", n: "O deslocamento automático move cada viagem por si e não alinha a cadeia de inversão, por isso verifique depois o sentido oposto." }
    ]
  },
  graph: {
    title: "O diagrama de tráfego",
    lead: "O diagrama mostra como os comboios circulam entre duas estações. Ajuda a ver onde os comboios se alcançam e onde os intervalos são demasiado longos ou irregulares.",
    steps: [
      { t: "Abra o separador <b>Diagrama de tráfego</b>. Indique a estação A e a estação B (no mesmo sentido, não tendo de ser vizinhas) e prima <b>Criar diagrama</b>. O botão ⇄ troca A e B." },
      { t: "Como ler: na <b>vertical</b> — estações, na <b>horizontal</b> — tempo. Cada linha é uma viagem. Quanto mais inclinada a linha, mais rápido o comboio; um troço plano é uma paragem numa estação." },
      { t: "Na barra lateral: <b>viagens inversas</b>, <b>linhas vizinhas</b> (que cobrem apenas parte do troço escolhido), <b>conflitos</b>, <b>tipos de comboio</b>, <b>estações no diagrama</b> e zoom. Os botões no fim dos filtros à esquerda mostram ou ocultam cada linha." },
      { t: "Um marcador vermelho é um conflito. Há dois tipos: “estação” (dois comboios na mesma plataforma demasiado próximos) e “ultrapassagem” (linhas de comboios do mesmo sentido que se cruzam entre estações). Passe o rato por cima para ver o problema e uma sugestão. O cruzamento de linhas de comboios <i>em sentidos opostos</i> é perfeitamente normal." },
      { t: "Arraste uma linha para deslocar uma viagem (as regras de <code>Shift</code> e <code>Ctrl</code> são as mesmas do painel). Um clique numa linha abre a viagem. Ligações finas mostram a inversão: onde uma viagem termina e a inversa começa." }
    ]
  },
  route: {
    title: "Linhas e ficha da linha",
    lead: "O separador “Linhas” lista todas as linhas do servidor. A partir daí abre-se a ficha: o horário de um dia inteiro de uma linha.",
    steps: [
      { t: "Abra o separador <b>Linhas</b>. A lista pode ser pesquisada por nome, filtrada por tipo e origem (real / provisória) e ordenada clicando no cabeçalho de uma coluna. As colunas à direita são estatísticas de atraso; acumulam-se desde o arranque da aplicação." },
      { t: "Clique numa linha para abrir a ficha: paragens (o botão ⧉ copia as coordenadas), o esquema da composição do comboio e o horário." },
      { t: "Como ler a tabela: uma <b>coluna</b> é uma viagem, uma <b>linha</b> é uma estação. Uma célula mostra a hora planeada; o desvio em direto vem entre parênteses; <b>!</b> é um conflito; os traços indicam uma alteração manual. Um atraso só é mostrado para as estações que o comboio ainda não alcançou." },
      { t: "Botões no cabeçalho: ☆ (uma linha e a inversa vão para os favoritos em par), “Linha inversa”, “Abrir o diagrama de tráfego”, “Criar uma linha provisória a partir desta”, “Repor alterações desta linha”." },
      { t: "Para levar um horário para o jogo copie a <b>fórmula de horário</b> (botão ⧉). O formato é <code>D+X*I</code>: <b>D</b> é a hora da primeira partida, <b>X</b> é quantas partidas mais, <b>I</b> é o intervalo. A hora é sempre UTC, como o servidor espera.", n: "Uma viagem deslocada à mão aparece como uma linha separada, com a sua própria hora." }
    ]
  },
  drafts: {
    title: "Linha provisória: testar uma ideia antes de a construir",
    lead: "Uma linha provisória existe apenas na aplicação. Participa no painel, no diagrama e na deteção de conflitos, por isso pode ver de antemão como uma nova linha afetará a rede.",
    steps: [
      { t: "Prima <b>+ Nova linha provisória</b> (o botão existe em vários separadores). Abre-se um formulário." },
      { t: "Preencha o nome, o número, a cor e o tipo. O depósito é opcional." },
      { t: "No bloco <b>Paragens</b> comece a escrever o nome de uma estação e escolha-a na lista. Adicione as paragens por ordem. Os tempos de paragem e de percurso são sugeridos automaticamente e podem ser editados." },
      { t: "Defina a hora de partida da primeira estação. Se indicar também um <b>intervalo</b> (<code>HH:MM:SS</code>, p. ex. <code>02:00:00</code>), são geradas viagens para o dia inteiro a esse passo." },
      { t: "Prima <b>Guardar</b>. A linha aparece na lista marcada como “provisória”. Pode adicionar ou remover viagens individuais na ficha da linha." },
      { t: "Um atalho: na ficha de uma linha real prima “Criar uma linha provisória a partir desta” — todas as paragens e tempos são copiados, só tem de os ajustar.", n: "As linhas provisórias não chegam ao jogo. Para construir a linha a sério, use a fórmula de horário da ficha." }
    ]
  },
  problems: {
    title: "Áreas problemáticas: resumo de toda a rede",
    lead: "Este separador reúne o que precisa de atenção: estações com conflitos e linhas que circulam com atraso.",
    steps: [
      { t: "Abra o separador <b>Áreas problemáticas</b>. O seletor no topo limita o resumo a toda a rede ou apenas aos favoritos." },
      { t: "Secções: <b>conflitos por estação</b>, <b>conflitos por linha</b>, <b>“Atrasadas agora”</b> e <b>maior atraso médio</b>. Uma linha e a sua inversa aparecem numa só ficha — é o mesmo comboio em inversão." },
      { t: "Um clique numa estação abre o seu painel, um clique numa linha abre a sua ficha. A ficha de estação tem o botão <b>Corrigir por deslocamento</b> (ver “Conflitos”)." },
      { t: "Os dados acumulam-se enquanto trabalha: a aplicação analisa as estações em segundo plano, por isso o resumo fica mais completo alguns minutos após o arranque. O botão “Analisar de novo” na nova interface reinicia a análise." }
    ]
  },
  favorites: {
    title: "Favoritos: acesso rápido",
    lead: "As estações e linhas de que precisa com frequência podem ser fixadas e abertas com um clique.",
    steps: [
      { t: "Clique em ☆ à esquerda do nome em <b>Estações e linhas</b>. Os <b>favoritos</b> aparecem no topo." },
      { t: "Os favoritos estão no menu lateral. Use × para remover um item." },
      { t: "Uma linha é adicionada como <b>par</b> com o seu sentido inverso; remover uma remove ambas." },
      { t: "Os favoritos pertencem a um servidor: depois de mudar de servidor só são mostradas as suas estações.", n: "As notificações e as “Áreas problemáticas” podem limitar-se apenas aos favoritos." }
    ]
  },
  notifications: {
    title: "Notificações de conflitos e atrasos",
    lead: "A aplicação pode avisá-lo enquanto está ocupado noutra janela.",
    steps: [
      { t: "Abra <b>Definições</b> → bloco <b>Notificações</b>." },
      { t: "Ative o que precisa: notificações de novos conflitos de plataforma e de novos atrasos. Para os atrasos escolha o limiar em minutos." },
      { t: "Para evitar ruído ative “Apenas favoritos” e defina a pausa entre notificações.", n: "Se o sistema bloquear as notificações, aparece uma sugestão por baixo do bloco — permita-as nas definições do sistema." }
    ]
  },
  boards: {
    title: "Editor: um horário de estação para imprimir",
    lead: "O separador “Editor” → “Horário” é uma tela para um horário imprimível, como os que estão nas paragens: o horário insere-se com um botão e o resto organiza você.",
    steps: [
      { t: "Abra o <b>Editor</b> e escolha o modo <b>Horário</b>. Escolha o tamanho da folha (A4 vertical, A4 horizontal ou personalizado) e a cor de fundo." },
      { t: "Selecione uma estação e clique em <b>Inserir horário da estação</b>. Para uma linha, escolha o sentido e insira as partidas da primeira estação." },
      { t: "Ajuste a tabela: <b>Colunas</b> (chegada, partida, linha, cor da linha, destino, plataforma) → “Inserir colunas”; <b>Filtros</b>; número de secções; tamanho do tipo de letra; intervalo entre horas; idioma da tela." },
      { t: "Adicione decoração com os botões <b>Inserir</b>: texto, quadrado, círculo, triângulo, linha, imagem, esquema da estação. Cada objeto pode ser arrastado, rodado pela alça do canto (<code>Shift</code> — passos de 45°) e alterado no painel “Objeto”: cor, alinhamento, camadas, grupo (<code>Ctrl+G</code>), cópia (<code>Ctrl+D</code>), estilo da linha, opacidade." },
      { t: "Texto: escolha um tipo de letra na lista pesquisável (★ para favoritos); o botão “Fontes do PC” adiciona as instaladas no seu sistema; depois tamanho, negrito, alinhamento." },
      { t: "As células da tabela podem ser editadas à mão — as suas alterações são guardadas e sobrevivem a uma reconstrução da tabela. O botão “Ajustar folha à tabela” adapta o tamanho da folha." },
      { t: "Ao terminar: <b>Exportar PNG</b> (1×, 2× ou 4×), copiar para a área de transferência, guardar como predefinição ou criar um <b>código de partilha</b> — texto que pode enviar a um amigo, que o cola através de “Importar código”.", n: "Amplie a tela com <code>Ctrl</code> + roda ou com os botões +/−. Anule e repita com <code>Ctrl+Z</code> / <code>Ctrl+Y</code>." }
    ]
  },
  scheme: {
    title: "Mapa da rede: desenhar um esquema de linhas",
    lead: "O editor de mapas constrói um esquema limpo das linhas de metro ou elétrico a partir dos dados do servidor, depois deixa-o aperfeiçoar à mão e partilhar.",
    steps: [
      { t: "Abra <b>Mapa de rede</b> no menu lateral. Use ＋ junto à lista para acrescentar mapas com definições próprias." },
      { t: "Prima <b>Tipos de linha</b> e assinale o que desenhar. Depois prima <b>Construir a partir do MTR</b> — estações e linhas são dispostas segundo as coordenadas reais." },
      { t: "Se o mapa já existe, antes de reconstruir a aplicação mostra o que será adicionado, removido ou renomeado. As suas alterações manuais são mantidas." },
      { t: "Aperfeiçoe o resultado com as ferramentas à esquerda (os botões mostram as teclas de atalho): <code>V</code> selecionar, <code>L</code> linha, <code>S</code> estação, <code>T</code> correspondência, <code>R</code>/<code>O</code>/<code>D</code> formas, <code>A</code> texto, <code>I</code> ícone. Arraste estações e nós; um duplo clique numa linha adiciona um ponto; arrastar no espaço vazio seleciona com uma moldura." },
      { t: "Selecione uma estação e use ↑ ou ↓ à direita para ordenar as linhas de cada lado. Arraste os números nos terminais. Clique na legenda para editar as linhas e as cores." },
      { t: "Ative <b>Dados em direto</b> para ver anéis vermelhos nas estações com conflitos e pulsação nas linhas atrasadas diretamente no mapa." },
      { t: "Para partilhar: o botão <b>Partilhar</b> oferece guardar um único <b>ficheiro HTML</b> (abre para qualquer pessoa, offline) ou abrir o mapa <b>num navegador</b>, onde se atualiza sozinho. <b>Exportar PNG/SVG</b> dá uma imagem e <b>Para o horário</b> coloca o mapa no horário imprimível.", n: "Anular é <code>Ctrl+Z</code>, também para uma “Construir a partir do MTR” inteira. O botão ⤢ ajusta o mapa ao ecrã." }
    ]
  },
  settings: {
    title: "Definições: idioma, hora, aspeto, atualizações",
    lead: "As definições são guardadas automaticamente e sobrevivem a um reinício.",
    steps: [
      { t: "<b>Idioma</b>: “Automático” segue o idioma do sistema; estão disponíveis RU, EN, DE, FR, PL, PT e CS. <b>Fuso horário</b>: todas as horas são recalculadas de uma vez, enquanto o próprio servidor as guarda em UTC." },
      { t: "<b>Servidores MTR</b> é a lista de endereços (ver “Início rápido”). Mudar de servidor recarrega os dados." },
      { t: "<b>Marcadores de rotas</b>: para cada tipo (comboio, elétrico, autocarro…) escolha a forma do emblema e o que leva dentro — um número, um ícone ou nada. Os marcadores aparecem em listas, fichas e no painel." },
      { t: "O <b>menu lateral</b> dá acesso ao painel da estação, diagrama, editores e definições. O botão no topo recolhe o menu." },
      { t: "<b>Atualizações</b>: a aplicação verifica sozinha se há novas versões; “Receber versões beta” traz novidades mais cedo, mas com possíveis erros. O botão “Procurar atualizações” faz uma verificação manual." },
      { t: "<b>Diagnóstico</b> → “Ficheiro de relatório de erro” guarda um ficheiro de texto com a versão, o estado do servidor e os erros recentes. Não contém palavras-passe nem dados pessoais — anexe-o livremente a um relatório de erro." }
    ]
  },
  trouble: {
    title: "Se algo não funcionar",
    lead: "Situações comuns e o que fazer.",
    steps: [
      { t: "<b>“Sem ligação ao MTR”.</b> Verifique se o servidor está a correr, se o endereço certo está selecionado nas Definições e se o mapa web está ativado no servidor (o mapa tem de abrir num navegador nesse endereço). Entretanto a aplicação continua a mostrar os últimos dados guardados." },
      { t: "<b>A lista de estações está vazia.</b> Aguarde alguns segundos após o arranque ou a mudança de servidor — os dados ainda estão a carregar." },
      { t: "<b>As horas parecem erradas.</b> Verifique o fuso horário nas Definições: por omissão é usado o fuso do sistema. Os diagramas vão da sua meia-noite local à meia-noite seguinte." },
      { t: "<b>Os atrasos não se veem.</b> Vêm com os dados em direto. Se o servidor não responde há muito tempo, a aplicação mostra um instantâneo antigo e oculta o desvio “em direto”." },
      { t: "<b>As alterações desapareceram.</b> As alterações e os favoritos são guardados por servidor; confirme que está selecionado o mesmo servidor em que as fez." },
      { t: "<b>Nada resolveu.</b> Guarde o “Ficheiro de relatório de erro” (Definições → Diagnóstico) e envie-o através do botão “Apoio”." }
    ]
  },
  keys: {
    title: "Resumo: rato e teclas de atalho",
    lead: "As combinações mais úteis no painel e no diagrama.",
    steps: [
      { t: "Tenha presente:", n: "O editor tem as suas próprias teclas: <code>Ctrl+G</code> agrupar, <code>Ctrl+D</code> duplicar, <code>Del</code> eliminar; no mapa da rede as letras das ferramentas <code>V L S T R O D A I</code>." }
    ]
  }
},
fig: {
  "MTR Servers": "Servidores MTR",
  "MTR online": "MTR online",
  "Settings: server list": "Definições: lista de servidores",
  "+ New draft route": "+ Nova linha provisória",
  "Station search with suggestions": "Pesquisa de estação com sugestões",
  "now": "agora",
  "conflict": "conflito",
  "late": "atrasado",
  "early": "adiantado",
  "platform moved": "plataforma alterada",
  "edited by hand": "editado à mão",
  "Board of station Alpha": "Painel da estação Alpha",
  "Red ring": "Anel vermelho",
  "conflict: too close to another train": "conflito: muito perto de outro comboio",
  "Amber": "Âmbar",
  "the train is late": "o comboio está atrasado",
  "Mint": "Menta",
  "arrives ahead of schedule": "chega antes da hora",
  "Blue": "Azul",
  "platform changed by hand": "plataforma alterada à mão",
  "Yellow dashes": "Tracejado amarelo",
  "you moved the time": "mudou a hora",
  "What the rings mean": "O que significam os anéis",
  "min": "min",
  "↳ the reverse-direction trip (turnaround chain) moves along": "↳ a viagem inversa (cadeia de inversão) move-se também",
  "all trips": "todas as viagens",
  "platform": "plataforma",
  "undo": "anular",
  "Ctrl+click": "Ctrl+clique",
  "chain": "cadeia",
  "Dragging a train block": "Arrastar um bloco de comboio",
  "Conflict found — suggestion:": "Conflito encontrado — sugestão:",
  "Shift L3 by 4 min": "Deslocar L3 em 4 min",
  "Apply": "Aplicar",
  "Highlight turnaround chain": "Destacar cadeia de inversão",
  "↩ Reset route edits": "↩ Repor alterações da linha",
  "Open route card": "Abrir ficha da linha",
  "Context menu of a block": "Menu de contexto de um bloco",
  "Min. interval for a conflict": "Intervalo mín. para conflito",
  "3 min": "3 min",
  "Platforms": "Plataformas",
  "Routes": "Linhas",
  "Sidebar filters": "Filtros da barra lateral",
  "Overtake: L3 catches up with R1": "Ultrapassagem: L3 alcança R1",
  "Tip: move R1 3 min earlier": "Dica: adiantar R1 em 3 min",
  "Train graph Alpha — Delta": "Diagrama Alpha — Delta",
  "Reverse": "Inversa",
  "Graph": "Diagrama",
  "Draft from this": "Provisória desta",
  "Reset edits": "Repor alterações",
  "“!” conflict · dashes — manual edit · (+2) — live delay, min": "“!” conflito · traços — edição manual · (+2) — atraso em direto, min",
  "Route card": "Ficha da linha",
  "Name": "Nome",
  "Number": "Número",
  "Color": "Cor",
  "Type": "Tipo",
  "Departure": "Partida",
  "Interval": "Intervalo",
  "Stops": "Paragens",
  "Add a station…": "Adicionar estação…",
  "Save": "Guardar",
  "Cancel": "Cancelar",
  "Draft route form": "Formulário de linha provisória",
  "Whole network": "Toda a rede",
  "Favorites": "Favoritos",
  "Conflicts by station": "Conflitos por estação",
  "Delayed now": "Atrasadas agora",
  "Largest average delay": "Maior atraso médio",
  "Fix by shifting": "Corrigir deslocando",
  "The “Problem areas” tab": "O separador “Áreas problemáticas”",
  "Quick-access bar: click to open, × to remove": "Acesso rápido: clique para abrir, × para remover",
  "Notifications": "Notificações",
  "New platform conflicts": "Novos conflitos de plataforma",
  "New delays": "Novos atrasos",
  "Delay threshold": "Limiar de atraso",
  "Favorites only": "Apenas favoritos",
  "Notification settings": "Definições de notificações",
  "Insert · Object · Text": "Inserir · Objeto · Texto",
  "Departures": "Partidas",
  "Insert station schedule": "Inserir horário da estação",
  "Editor: printable station timetable": "Editor: horário imprimível da estação",
  "Build from MTR": "Construir do MTR",
  "Export PNG": "Exportar PNG",
  "Share": "Partilhar",
  "Properties": "Propriedades",
  "Network map (made-up)": "Mapa da rede (inventado)",
  "Share the map": "Partilhar o mapa",
  "HTML file": "Ficheiro HTML",
  "One file: opens anywhere, even offline.": "Um ficheiro: abre em qualquer lado, até offline.",
  "Save HTML file": "Guardar ficheiro HTML",
  "In a browser": "Num navegador",
  "While the app runs, the tab refreshes itself.": "Com a aplicação aberta, o separador atualiza-se sozinho.",
  "Open in browser": "Abrir no navegador",
  "The Share dialog": "A janela Partilhar",
  "Route markers": "Marcadores de rotas",
  "Shape and content are set separately for each route type": "Forma e conteúdo definem-se por tipo de linha",
  "Route marker shapes": "Formas dos marcadores",
  "Language": "Idioma",
  "Time zone": "Fuso horário",
  "Interface": "Interface",
  "☐ new look": "☐ novo visual",
  "Updates": "Atualizações",
  "☐ beta builds": "☐ versões beta",
  "Diagnostics": "Diagnóstico",
  "bug-report file": "ficheiro de relatório",
  "The Settings tab": "O separador Definições",
  "zoom the board and graph": "zoom do painel e do diagrama",
  "shift all trips of a route": "deslocar todas as viagens da linha",
  "other platform": "outra plataforma",
  "highlight turnaround chain": "destacar cadeia de inversão",
  "clear highlight / selection": "limpar destaque / seleção",
  "undo / redo": "anular / repetir",
  "en": "pt",
  "Hotkeys": "Atalhos"
}
}); })();
