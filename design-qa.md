# Revisão visual da CEPAC

final result: blocked

A referência CEPAC-Church.png mede 1440 × 4030. O recorte WebP de abertura foi inspecionado separadamente. O navegador recusou a autorização para abrir o servidor local. Não foi possível comparar capturas da página com a referência ou validar a interação no navegador.

## Conferência pendente

- Em 1440 px, comparar a primeira foto, a quebra do título, os controles, a sobreposição das fotos e as margens de 96 px.
- Em 390 px, conferir o menu, os rostos nos recortes, os botões, os horários e a rolagem da galeria.
- Usar Tab, Enter, setas e Escape. Confirmar foco visível, pausa e retomada, movimento reduzido, cópia do endereço e carregamento do mapa após o clique.

O conteúdo aprovado para revisão muda a altura das seções. A faixa de horários inclui quatro encontros. A agenda inicial não apresenta eventos ilustrativos. O acesso de obreiros permanece oculto.

## Dashboard de louvor

final result: passed

Comparei o Início com a captura fornecida em uma prévia local com dados fictícios. A composição de 1470 px e a versão de 390 px foram exibidas lado a lado em escala reduzida. Corrigi o espaçamento e as bordas que os cartões de escala herdavam do site. Conferi os temas claro e escuro, os detalhes do ensaio e a expansão do menu móvel. O navegador não registrou erros durante esses testes.

A prévia usou iniciais para pessoas sem foto. Os atalhos seguem os recursos e permissões do CEPAC. A verificação não incluiu uma sessão autenticada com dados reais.

## Escalas e Início do louvor

Referências em ~/Desktop, capturas de 16/12/2026 às 23.07.00, 23.07.53, 23.08.47 e 23.29.43. As imagens de 2940 × 1912 a 2× têm área útil de 1470 × 833 CSS sem o navegador. Conferi o componente com dados fictícios a 1470 e 390 px de largura, lado a lado a 52%. Capturas na conversa, sem arquivo separado.

A primeira revisão mostrou o botão de criação sobre os cartões no celular e o mês com a cor do site. Na segunda, o botão ficou junto dos filtros no celular e o mês herdou a cor do módulo. Conferi a barra lateral e o logo no Início após mudar a importação do CSS. Os três modos ficaram acessíveis por botões com texto. Verifiquei o histórico, duas escalas no mesmo dia e a navegação de dezembro para janeiro. A prévia registrou um erro de MutationObserver sem origem identificada e erros temporários durante a troca do nome do CSS. A tela voltou a renderizar após a troca. Não testei a sessão do Safari.

final result: passed

## Indisponibilidades, mensagens, escalas, músicas e ministério

As seis referências de ~/Desktop/Captura de Tela 2026-12-16 às 23.35.24, 23.36.14, 23.36.43, 23.37.01, 23.37.27 e 23.39.24 são PNGs em 2×, com cerca de 1460 × 835 px CSS. Comparei os componentes em 1470 × 833 e 390 × 833 lado a lado a 52% no navegador interno. As capturas de implementação ficaram na conversa.

Conferi o calendário com a lateral aberta, pesquisa por nome, filtro pessoal, agrupamento de mensagens, menu de criação, editor manual e automático, equipe sugerida, cadastro de músicas, capa e troca de aba de membros. A primeira comparação revelou o logo da busca ampliado, quebra do botão Enviar e um aviso no seletor de função. Na segunda, o logo ocupou 24 px, o botão ficou em uma linha e o seletor manteve as funções sugeridas sem avisos. A pessoa indisponível ficou sem seleção.

A prévia usou dados fictícios, a capa padrão do site e iniciais nos avatares. Não houve envio de mensagens, consulta real ao Deezer ou gravação no Supabase remoto. As regras de repetição e visibilidade foram testadas localmente em PostgreSQL via PGlite.

final result: passed

## Identidade institucional no Louvor

A referência atual é o site institucional em app/site.css e app/layout.tsx. O módulo compartilha o componente de marca, a tipografia, as variáveis de tema e o vermelho de ação. O verde continua indicando presença confirmada.

Conferi Início, Escalas, Calendário, Ministério e Mensagens com dados de teste nas larguras de 1470 e 390 px, altura de 833 px, a 52% na prévia dupla. As capturas estão na conversa. A barra lateral inicialmente exigia rolagem para ver Configurações. Depois de compactar os itens em alturas menores, o logotipo e as preferências ficaram visíveis juntos. Verifiquei os dois temas e o menu pessoal móvel. O erro de MutationObserver da prévia dupla não se repetiu na página isolada ao abrir Início e Escalas.

final result: passed
