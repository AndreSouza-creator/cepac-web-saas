# CEPAC Church

Revisão local em português brasileiro com Next.js App Router, React e TypeScript. O site público funciona com os dados do repositório. A área de conta usa Supabase Auth. A indexação está desativada. O mapa do Google só é carregado quando a pessoa pede para vê-lo.

## Executar

Use Node.js 24 e pnpm 11. Na raiz do projeto, execute os comandos abaixo e abra [a página inicial](http://127.0.0.1:3040).

```sh
pnpm install --frozen-lockfile
pnpm dev -H 127.0.0.1 -p 3040
```

Para conferir a compilação, execute `pnpm test` e `pnpm build`. A versão compilada pode ser iniciada com `pnpm start -H 127.0.0.1 -p 3041`.

## Deploy na Vercel

1. Importe o repositório `AndreSouza-creator/cepac-web-saas` na Vercel.
2. Use a raiz do repositório e a branch de produção `main`.
3. Mantenha as configurações de instalação e compilação de `vercel.json`. O projeto usa Node.js 24 e pnpm 11.25.0.
4. Para usar os dados locais, deixe as variáveis de ambiente vazias. Para usar o Supabase, configure as duas variáveis de `.env.example` no ambiente correspondente. Use somente a chave pública.
5. Clique em **Deploy**. Confira a página inicial, a agenda e os ministérios na URL gerada.

O deploy usa as imagens prontas de `public/`. A indexação continua desativada durante a revisão.

## Conteúdo e fotos

- `pnpm editorial` reconstrói `lib/content.json`, `lib/data.json` e `supabase/seed.sql` a partir da proposta em Markdown. O extrator depende da ordem das seções e dos blocos desta edição. Revise as diferenças após mudanças editoriais. A seção 18 fornece os destinos. As notas internas, os textos condicionais de coleta e os exemplos de eventos ficam fora das páginas.
- `lib/links.ts` concentra os destinos das ações. As conversas gerais levam ao Instagram oficial. A página de oração orienta o atendimento presencial.
- `pnpm images` usa Sharp e o executável heif-convert do libheif. As versões WebP já estão incluídas. Só é necessário regenerá-las ao atualizar o acervo. Os originais permanecem em img-siteinstitucional. Ajuste os recortes horizontais em scripts/images.mjs e os focos em app/site.css. A família tipográfica fica na variável CSS --font.
- O carrossel usa 10 segundos por padrão. CAROUSEL_MS em .env.local muda o intervalo em milissegundos, com mínimo de 5 segundos. A animação é desativada com movimento reduzido e a rotação pausa quando o destaque sai da tela.

## Supabase opcional

Em um projeto de revisão vazio, execute supabase/schema.sql e depois supabase/seed.sql no editor SQL. O segundo arquivo marca como publicados no banco de revisão apenas os registros que aparecem na prévia local. Não execute essa carga em produção sem validação editorial. Em .env.local, defina SUPABASE_URL com a URL do projeto sem barra final e SUPABASE_PUBLISHABLE_KEY com a chave pública. Reinicie o servidor. Não use uma chave de serviço.

O servidor consulta a Data API do Supabase. A tabela cepac usa kind e position para coleção e ordem, payload para os campos e published para visibilidade. Rascunhos começam ocultos. A política de leitura permite somente registros publicados e os papéis públicos não têm escrita. O arquivo lib/data.json mostra os campos de cada coleção. Sem credenciais, a agenda especial começa vazia. Em falha de conexão, o site mantém a programação regular local e avisa que a agenda não pôde ser consultada. Exceções remotas ficam indisponíveis durante a falha.

- highlights aceita campanhas, avisos e eventos. Use label, title, photo e actions. Para chamadas novas, inclua hrefs na mesma ordem e interval opcional em milissegundos. Mantenha a recepção na posição zero. Os nomes de foto são culto, casa, oracao, intercessao, infantil, louvor, comunidade, casal e templo.
- weekly usa weekday de 0 a 6 a partir de domingo. Uma linha exceptions informa id do encontro semanal, date em AAAA-MM-DD e time no formato 10h15. A alteração vale para a próxima ocorrência correspondente e expira à meia-noite local. O fuso é America/Sao_Paulo.
- events usa slug único, title, description, photo e start em ISO 8601 com deslocamento de fuso. Reserve tarde-da-vitoria para o encontro recorrente. Informe end para liberar o Google Agenda, registration para inscrição e location e map se o encontro ocorrer em outro local. Use status closed, cancelled ou rescheduled conforme necessário. Só marque published após confirmação. A listagem considera o instante de início como limite para eventos futuros.
- ministries e messages seguem o formato do arquivo inicial. Preserve a ordem dos temas e os links oficiais.

## Autenticação

Configure `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` no servidor e habilite o provedor de e-mail em Supabase Auth. Sem essas variáveis, o site público continua disponível e o login fica indisponível.

O link **Minha conta** no rodapé leva a `/conta`. A página valida o usuário com `getUser()` e redireciona visitantes sem sessão para `/login`. O formulário aceita contas existentes com e-mail e senha. A equipe pode criar usuários em **Authentication → Users**. Para restringir o cadastro à equipe, desative **Allow new users to sign up** no projeto Supabase. A ausência de um formulário de cadastro não bloqueia a API.

As ações de servidor gravam cookies HttpOnly. O proxy renova a sessão nas rotas de acesso e conta. Sair encerra a sessão atual. O login não concede permissão para editar o conteúdo institucional.

## Verificação

Execute `pnpm test` e `pnpm build`. A suíte simula o Supabase Auth para testar acesso sem sessão, senha inválida, login, renovação e saída. Para validar com uma conta de teste confirmada, abra `/conta`, entre, recarregue a página e confira o e-mail. Saia e confirme que abrir `/conta` novamente exige login. Consulte [o roteiro visual](design-qa.md).

## Antes de publicar

1. Confirmar programação, ponto no mapa, recepção e acessibilidade. O anúncio de mudança para Rua Itata, 102 diverge do endereço anterior do YouTube e Linktree. Confirmar o domingo às 10h15 e a exceção de Santa Ceia às 10h.
2. Validar turmas, idades e atendimento infantil durante o culto.
3. Confirmar a interpretação de “Juntos somos Sua casa” em Efésios 2 e a leitura editorial de “O que nos move”.
4. Revisar as descrições e o agrupamento de GC, Moriah, CDV e Partir do Pão.
5. Definir responsáveis pelos canais, acesso, retenção e aviso de privacidade antes de qualquer coleta. Manter pedidos de oração fora do contato geral.
6. Confirmar o destino da Área de Obreiros e as datas de eventos especiais. Validar a revisão visual e a integração com o banco antes de liberar a publicação.
