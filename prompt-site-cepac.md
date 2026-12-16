# Prompt para desenvolver o site institucional da CEPAC Church

Desenvolva no repositório atual o site público responsivo da CEPAC Church, Comunidade Evangélica Palavra Amor e Cruz, em português brasileiro, com Next.js, TypeScript e Supabase. Entregue uma aplicação navegável para revisão local. Deixe a publicação e o painel administrativo para uma etapa posterior.

Uma pessoa da Cidade Ademar que nunca entrou na igreja deve conseguir descobrir, pelo celular, quando ir, como chegar e o que esperar ao chegar. Quem já participa deve encontrar a programação da semana, ouvir uma mensagem, conhecer uma equipe ou saber como pedir oração.

## Comece pelos materiais do projeto

Leia os arquivos completos antes de desenhar as páginas. Preserve os originais.

- `copywriting-cepac.md` fornece o texto de cada página, os botões, os metadados e as variações de conteúdo. Use as seções 01 a 17 integralmente nos contextos correspondentes. Consulte a seção 18 para mapear links e registrar pendências. Ela é interna.
- `voz-da-cepac.md` orienta toda redação complementar, inclusive menus, avisos, erros e textos acessíveis. Os exemplos e o caderno de evidências servem à equipe editorial.
- `ministerios-cepac.html` define o inventário, a ordem dos temas e a navegação do diretório. Adapte a apresentação ao restante do site.
- `CEPAC-Church.png` é a referência visual da página inicial em 1440 px. Recrie a composição com elementos semânticos e texto selecionável.
- `img-siteinstitucional/` é a única fonte de fotografias e logotipos. Examine também a subpasta `Logos`.

Quando a imagem e o texto divergirem, siga o Markdown para conteúdo e o PNG para composição. Por exemplo, use “Louvor” no destaque de ministérios e descarte os eventos ilustrativos do protótipo. Trate os textos como propostas para revisão. Registre conflitos factuais sem resolvê-los por suposição.

Interprete as linhas iniciadas por “>” como notas editoriais, o negrito de ações como links ou botões e as chaves como dados dinâmicos. Separe estados alternativos. Nunca mostre ao visitante instruções, campos vazios, chaves, exemplos de cadastro ou notas de revisão.

## Escreva com a voz da CEPAC

Preserve os títulos, parágrafos e chamadas propostos. Para lacunas, escreva como alguém da comunidade que também está ouvindo a Palavra. Use “nós” para convicções e “você” para abrir uma conversa. Preserve “a gente” onde já aparece. Apresente Jesus pelo nome antes de se referir a Ele por pronome.

Mantenha a formulação pública exatamente como fornecida.

> Expressando o amor de Deus, vivendo Sua palavra e manifestando o poder do Espírito Santo.

Em convites, explique o que acontece e como participar. Na primeira menção, escreva Escola Bíblica Dominical por extenso. Em reflexões, aproxime a passagem de uma decisão da semana e inclua quem escreve na pergunta. Em oração, ofereça escuta sem prometer resultados. Ao agradecer, mencione o gesto concreto de quem serviu. Evite pressão, superlativos, jargão e frases que poderiam aparecer em qualquer igreja.

Diferencie citação bíblica, paráfrase e aplicação. Não atribua textos editoriais aos pastores, invente testemunhos ou apresente uma interpretação como declaração oficial de fé. Reserve “Juntos somos Sua casa” para o contexto proposto de Efésios 2:20–22 até validação da campanha.

## Direção visual

Siga o ritmo do protótipo com cabeçalho branco, fotografia de culto em largura total, títulos fortes, seções editoriais com espaço generoso, faixa escura para os horários e vermelho do logo nas ações principais. Em 1440 px, use como ponto de partida 96 px de margem lateral e 1248 px de conteúdo. Preserve o alinhamento entre seções. No celular, empilhe as colunas, ajuste os recortes e mantenha ações e horários fáceis de localizar.

Use `LogotipoHorizontal.png` e, quando o espaço exigir, `Logo - Mobile.png`. Preserve proporções e cores. Use Avenir Next provisoriamente quando disponível no dispositivo, com alternativas locais sem serifa. Centralize a configuração para troca futura. Não distribua arquivos de fontes sem licença. Informe qualquer ausência de material essencial antes de substituir elementos oficiais.

Gere versões web otimizadas das fotos, inclusive HEIC, preservando enquadramento, orientação, rostos e arquivos originais. Defina pontos focais para desktop e celular. Evite imagens sintéticas, bancos de fotos, sombras pesadas, gradientes decorativos e excesso de cartões.

## Página inicial

1. Cabeçalho com logo ligado ao início, navegação central “Início”, “A Igreja”, “Ministérios”, “Agenda” e “Contato”. Reserve a direita para “Área de Obreiros” quando houver destino confirmado.
2. Carrossel imediatamente abaixo do cabeçalho. Abra com `Igreja orando.HEIC`, “Bem-vindo à CEPAC Church”, o único H1 “A igreja do seu bairro” e as ações “Planeje sua visita” e “Conheça a CEPAC”. Use a camiseta no segundo destaque, “Juntos somos Sua casa”, e uma cena de oração no terceiro, “Podemos orar com você?”. Preserve as chamadas da seção 02. Inclua progresso, anterior, próximo, pausa e retomada. Permita configurar o intervalo e cadastrar campanhas, avisos e eventos. Pause ao receber foco ou interação e respeite a preferência por movimento reduzido.
3. Sobre a CEPAC com duas fotos da comunidade, “Uma igreja para chamar de casa”, o parágrafo integral da seção 02 e “Nossa história”.
4. Horários dos cultos e encontros com dias, horas, endereço, “Como chegar” e “É minha primeira vez”. Use a mesma fonte de dados da agenda.
5. Próximos eventos com até três encontros especiais futuros confirmados em ordem cronológica, foto, data, título e detalhes. Sem eventos, exiba “Nesta semana na CEPAC” com o texto e o link para a programação semanal.
6. Ministérios com fotos em composição assimétrica, links para Infantil, Louvor e Intercessão e acesso ao diretório completo.
7. Instagram com @cepacchurch, galeria horizontal do acervo e “Seguir no Instagram”. Não apresente a galeria local como feed sincronizado.
8. Rodapé nas três colunas da seção 01, com localização, navegação, redes, contato e ano dinâmico. Exiba apenas destinos disponíveis.

## Páginas internas e jornadas

Implemente os textos, links, estados e metadados das seções correspondentes. Mantenha um H1 por página e uma hierarquia coerente nos subtítulos.

- `/visita` orienta quem chega sozinho, com crianças ou com dúvidas de acesso. Inclua as perguntas frequentes, o mapa, a cópia do endereço e os retornos de sucesso e falha.
- `/a-igreja` apresenta a comunidade, “O que nos move”, a história em `#nossa-historia`, a nova casa e o convite à conversa.
- `/ministerios` reúne as 37 equipes nos sete temas do HTML. Ofereça atalhos e “Voltar aos temas”. Preserve as descrições sem criar perfis de lideranças. Implemente `/ministerios/infantil`, `/ministerios/louvor` e `/ministerios/intercessao` com as seções 06 a 08.
- `/participar` organiza as conversas sobre Jesus, batismo, membresia e serviço.
- `/agenda` abre a programação regular em `#semana` e oferece filtros para encontros especiais, estado vazio e recuperação de erro. Em `/agenda/[evento]`, mostre somente ações disponíveis para o encontro selecionado.
- `/mensagens` apresenta as três mensagens e perguntas propostas, com os links exatos do documento. Identifique as reflexões como editoriais.
- `/oracao` começa pela versão presencial. Não encaminhe relatos ao formulário geral. A coleta privada depende de canal aprovado, destinatários, controle de acesso, retenção e aviso de privacidade definidos.
- `/contato` reúne endereço, trajeto e Instagram oficial. Quando houver formulário operacional, pré-selecione o assunto conforme a origem, permita alterá-lo e ofereça os 37 nomes em ordem alfabética. Use as validações e os retornos da seção 14. Nunca simule um envio.
- Para a Área de Obreiros, use apenas um destino confirmado. Se for externo, basta o link. Sem sistema disponível, oculte a entrada. Mantenha a minuta de `/privacidade` fora da área pública até aprovação e preenchimento integral.
- Implemente a página 404, a indisponibilidade temporária e os avisos breves da seção 17.

## Dados para revisão e implementação

Use inicialmente Rua Itata, 102, Cidade Ademar, São Paulo, SP. Cadastre domingo às 9h para Escola Bíblica Dominical e às 10h15 para culto de celebração, segunda-feira às 15h para Tarde da Vitória e quarta-feira às 20h para culto. Esses dados vieram da proposta editorial e aguardam validação antes da publicação. Um horário excepcional confirmado substitui o regular apenas na data indicada, em todas as páginas. Use o fuso America/Sao_Paulo.

Centralize textos e destinos. Modele no Supabase os destaques, a programação semanal, as exceções, os eventos, os ministérios e as mensagens. Separe rascunhos de registros publicados e limite a leitura pública aos dados publicados. Mantenha segredos no servidor. Se não houver credenciais, permita revisar o site localmente com os dados fornecidos e documente como conectar o Supabase. Preserve a distinção entre agenda vazia e erro de conexão.

Garanta navegação por teclado, link “Ir para o conteúdo”, foco visível, menu móvel acessível, contraste adequado e textos alternativos pertinentes. Otimize a foto inicial e carregue as demais conforme necessário. Use os títulos e descrições fornecidos para cada rota.

## Verificação e entrega

Execute a aplicação localmente e confira a página inicial em 1440 px e em celular de 390 px. Percorra os caminhos de primeira visita, horários, mapa, ministérios, oração e contato. Teste pausa do carrossel, navegação por teclado, exceção de horário, agenda vazia e falha de carregamento. Execute os testes disponíveis e a compilação de produção. Corrija os problemas encontrados.

Entregue o site para revisão com instruções de execução, resultado dos testes e lista curta de pendências para a igreja. Inclua programação e mapa, atendimento infantil, interpretação da campanha, descrições de GC, Moriah, CDV e Partir do Pão, canais de atendimento, privacidade e acesso de obreiros. Não publique o site nem ative coleta de dados nesta etapa.
