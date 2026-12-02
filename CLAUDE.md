# Bolha BR

Site para descobrir influencers brasileiros e ver o que está acontecendo em cada "bolha" (nicho). A navegação é um mapa de bolhas no estilo da grade de apps do Apple Watch, com zoom em camadas.

O protótipo funcional está em `prototype/index.html` (um único arquivo HTML com canvas e JS puro). Ele é a referência de comportamento e visual: ao portar para Next.js, mantenha a mesma experiência.

## Navegação (já decidida e aprovada)

- Camadas: **Nichos** (10) → **Sub-nichos** (4 por nicho, exceto Games que tem 5 — LoL foi adicionado depois e não há nada no código que trave esse número em 4, só era o padrão do protótipo) → **Influencers** (infinitos, em espiral hexagonal, os maiores no centro e diminuindo para fora) → **Ficha** (zoom máximo).
- Entra-se numa camada com zoom ou toque; sai-se com zoom para fora, botão ← , Esc ou o caminho no topo (Bolha BR › Humor › Esquetes).
- **Olho de peixe só nas bordas da tela**: o miolo é plano e preenche a tela inteira; as bolhas encolhem e somem apenas numa faixa estreita nas bordas. Nada de lente redonda/bola (o usuário rejeitou).
- Inércia ao arrastar e encaixe de uma bolha no centro ao soltar.
- **Animação de entrada**: ao abrir a página, as bolhas sobem de baixo, em cascata (fileira de baixo primeiro), com um leve quique.
- Na ficha, a área da lente encolhe para o cartão (direita) e o painel (esquerda) não cobrirem bolhas.

## Funcionalidades do protótipo

- Painel com abas: **Rolando** (notícias por bolha), **Para você** (resumo do dia, Bolha da semana, Passaporte), **Em alta** (top 10 da semana, "Descobri antes"), **Palpites** (enquetes + ranking).
- Bolhas com novidade pulsam e mostram um selo com a contagem do que é novo **desde a última visita**.
- Seguir nicho, sub-nicho ou influencer; o que é seguido vai para o centro do mapa e alimenta o sino de **Avisos**.
- Compartilhar notícia ou ficha como card de story.
- Ficha: @, cidade, "por que ficou famoso", alcance por rede, engajamento, "Nas notícias", vizinhos na bolha.
- Estado salvo em localStorage (sem login).

Todos os dados do **protótipo** (`prototype/index.html`) são fictícios (nomes gerados) — ele é só a referência de comportamento/visual, nunca foi atualizado pra usar dado real, e está congelado assim de propósito. Nunca atribuir notícias inventadas a veículos reais.

## Status real vs. fictício no app (`app/`, Next.js)

Diferente do protótipo, o app em produção já mistura dado real onde dá — e
onde não dá, prefere deixar vazio/honesto a inventar. Por aba do painel
(`app/components/bolha/mount.ts`):

- **Rolando**: real (coletor `collect-news.ts`) + fictício só nas bolhas sem
  influencer real ainda (o fictício nunca é atribuído a uma pessoa real —
  ver filtro em `mountBolha`).
- **Para você**: "Hoje nas suas bolhas" e "Seu passaporte" já eram 100%
  reais (vêm do estado de navegação do próprio usuário). "Bolha da semana"
  agora escolhe pela bolha com mais notícia real nos últimos 7 dias
  (`weekly()`), não mais por rotação arbitrária.
- **Em alta**: 100% real. Virou "Top 10 agora" (maior alcance atual,
  `allRealInfluencers()` em `data.ts`) + "Descubra" (amostra diária
  determinística de influencers reais Micro/Médio). **Decisão tomada, não
  esquecida**: não existe ranking de "quem mais cresceu" porque não há
  histórico de alcance — só dá pra remedir quem veio do coletor do YouTube
  (`youtubeChannelId` preenchido), e mesmo assim precisaria de pelo menos
  uma semana de snapshots que ainda não existem. Se um dia quiser isso de
  volta: criar uma tabela de snapshot diário (`InfluencerSnapshot`) via
  `channels.list` da YouTube Data API (barato, ~1 unidade/50 canais) e um
  cron — não via `search.list` (caro, é o que já aperta a cota hoje).
- **Palpites**: 100% real desde que existe pelo menos uma enquete aberta
  (`Poll`/`PollOption`/`PollVote` no schema). Sem enquete aberta, mostra uma
  mensagem honesta em vez de conteúdo fictício. O ranking de palpiteiros com
  nomes inventados (Malu P., Caio R...) saiu — virou uma estatística real e
  anônima sobre os palpites do próprio usuário (sem login ainda não dá pra
  ter ranking com nome de verdade entre usuários, isso é Etapa 3).

### Como criar uma enquete real

Curadoria manual, olhando pra notícia real que já apareceu em "Rolando"
(ex: alguém favorito pra sair do BBB, resultado de campeonato). Via
`pnpm db:studio`: criar um `Poll` (campos `subNicheId`, `question`,
`closesAt`) e pelo menos 2 `PollOption` (campo `label`; `influencerId` é
opcional, só se a opção for literalmente "é essa pessoa"). Não existe
script pra isso de propósito — é uso esporádico, não precisa de automação.
O voto é anônimo (um `voterId` aleatório salvo no localStorage do usuário,
só pra impedir voto duplicado do mesmo navegador — rota
`app/api/polls/[id]/vote/route.ts`, primeira API route do projeto).

### Sugestões de influencer e feedback

Botão no cabeçalho (ícone de balão de fala, ao lado do sino) abre um
formulário (modal, `openFeedbackForm()` em `mount.ts`) com duas abas:
"Sugerir influencer" (nome + @ /link opcional) e "Feedback" (texto livre).
Envia pra `app/api/polls`-style route `app/api/suggestions/route.ts`, que
grava na tabela `Suggestion`. **Sem fila de aprovação nem painel admin** —
revisar via `pnpm db:studio`, mesmo padrão das enquetes. Sem proteção
contra spam/abuso ainda (sem captcha, sem rate limit) — aceitável enquanto
o tráfego for baixo; se crescer, é o primeiro lugar a reforçar.

## Preferências de design do usuário

- Fundo preto de relógio, uma cor viva por nicho, fonte Sora.
- **Não usar borda lateral colorida (border-left de destaque) em cards**: o usuário acha com cara de "gerado por IA".
- Fotos de pessoas reais: só imagens com licença livre (Wikimedia Commons), com crédito ao autor visível. Já em produção via `scripts/collect-wikipedia-images.ts` (ver detalhes abaixo) — quem não tem foto livre disponível continua com o círculo de iniciais, nunca com foto de outra fonte (ex: avatar do YouTube, que não é licença livre).
- O usuário prefere conversar em português e costuma pedir "me diga o que entendeu" antes de mudanças grandes.

## Convenções de código

- **Sem português no código**: nomes de variáveis, funções, tipos e comentários em inglês. Português só no conteúdo em si (textos de UI, dados de exemplo, notícias) e em documentos como este CLAUDE.md.

## Plano técnico

- **Stack**: Next.js (App Router) + TypeScript, deploy na Vercel conectada ao GitHub (push = deploy).
- **Etapa 1**: portar o protótipo para Next.js com os dados de exemplo. Sem variáveis de ambiente.
- **Etapa 2, dados reais**: banco Postgres (Supabase ou Neon, já em uso), coletores periódicos de fontes e IA (Claude API) para agrupar e resumir notícias por bolha. Regra: só publicar notícia confirmada por pelo menos 2 fontes.
  - **Coletor de notícias (construído, `scripts/collect-news.ts`, `pnpm collect:news`)**: objetivo não é só mostrar o canal/perfil da pessoa — é fazer quem tá de fora entender a situação atual entre as bolhas (ex: "Toguro e o dono da Cimed na novela do contrato de suplementação"). Funcionamento:
    1. Pra cada influencer real cadastrado, busca `news.google.com/rss/search?q="Nome"&hl=pt-BR&gl=BR` (`app/lib/google-news.ts`, Google Notícias, grátis, sem API key).
    2. Usa a **Gemini API** (`app/lib/gemini.ts`, nível gratuito — trocado da Claude API original por custo: a Pro do claude.ai não dá acesso à API, que é sempre paga à parte; o Gemini tem tier grátis real pra esse volume) pra: (a) descartar manchetes que só compartilham a palavra/nome por coincidência mas não são sobre a pessoa (ver nota abaixo), (b) juntar as que são a mesma história vinda de fontes diferentes (regra das 2+ fontes, reforçada em código, não só no prompt), (c) resumir em uma frase curta tipo as do protótipo, (d) marcar outras pessoas/bolhas reais que a notícia envolve.
    3. Salva como `NewsItem` real (`news_items` + `news_influencers`), deduplicado por URL de fonte entre rodadas. É somado à notícia fictícia já existente (nunca substitui silenciosamente; a fictícia que menciona um influencer real já é filtrada à parte, ver `mount.ts`).
    4. Roda manual por enquanto; automatizar com Vercel Schedules é o próximo passo (ver "Próxima tarefa").
  - **Cuidado conhecido: nomes curtos/genéricos geram falso positivo.** A busca do Google Notícias é por palavra, não por entidade — pra influencers com nome/apelido curto ou uma palavra comum (ex: "PANTERA", "Waning"), ela traz manchetes completamente sem relação (Pantera Negra da Marvel, um anime chamado "Waning Moon") que não são sobre a pessoa. Isso já aconteceu em produção (ver histórico de commits) e foi corrigido reforçando o prompt da Gemini pra descartar homônimos antes de agrupar — mas vale sempre desconfiar de notícia estranha vinda de alguém com nome genérico e checar a fonte antes de confiar cegamente num resultado novo.
  - Outras fontes pra expandir o catálogo de influencers (ainda fictício manualmente pesquisado, ver abaixo): YouTube Data API (canais e inscritos reais, sem risco de alucinação — provavelmente o próximo coletor a construir, já que pesquisa manual não escala), Twitch Helix API (lives e espectadores, grátis), TikTok Creative Center (sem API oficial, só via raspagem de terceiros), X API (pago por uso, depois).
  - Agendamento: no plano Hobby da Vercel, cron roda no máximo 1x por dia. Para coleta de hora em hora, usar Vercel Pro ou um agendador externo (ex. GitHub Actions chamando uma rota protegida por `CRON_SECRET`).
  - **Catálogo de influencers reais**: a base inicial (ver `prisma/seed.ts`) tinha ~101 pessoas pesquisadas e verificadas manualmente (uma por uma, via busca, cruzando @ e número de seguidores antes de entrar — pesquisa do ChatGPT sem busca ativa errou bastante handle/número, então nunca confiar sem checar). Pesquisa manual não escala pra centenas/milhares, então o coletor automático (`scripts/collect-youtube.ts`, YouTube Data API) já está construído e rodando — busca por categoria/sub-nicho e traz inscritos reais, sem alucinação.
  - **Regra do coletor: só pessoa, nunca organização.** O coletor da YouTube Data API filtra fora canais de organização/marca/liga/mídia/TV — ex: ligas e organizadoras de esports (PGL, BLAST, ESL), canais oficiais de jogo/empresa (Garena, Minecraft), redes/franquias (Smart Fit, TotalPass), canais de TV/novela/reality (Big Brother Brasil, Shark Tank Brasil), agências de notícia, revistas/mídia (Vogue Brasil) e canais "- Topic" auto-gerados pelo YouTube. O filtro (lista negra + regex) fica em `ORG_NAME_DENYLIST`/`ORG_NAME_PATTERNS` no topo do script — ao achar um novo caso que passou batido, adicionar ali (nome exato na lista, ou um padrão novo se for um tipo recorrente) e remover a entrada errada do banco.
  - **Critério pra incluir alguém com processo/investigação em aberto**: só excluir se envolver vítima direta (abuso, violência, menor de idade). Investigação por crime financeiro/administrativo (lavagem de dinheiro, apostas) não é motivo pra excluir — não diminui o alcance real da pessoa nem a relevância pro app.
  - **Fotos dos influencers**: coletor separado (`scripts/collect-wikipedia-images.ts`, usando `app/lib/wikipedia.ts`) busca, pra cada influencer real, a foto de capa do artigo correspondente na Wikipedia em português e só guarda (`imageUrl`/`imageCredit`/`imageSourceUrl` no banco) se a licença no Wikimedia Commons for livre (CC-BY, CC-BY-SA, CC0, domínio público) — nunca foto de outra fonte (ex: avatar do YouTube, que não é licença livre). O casamento nome↔artigo é deliberadamente conservador pra não colar a foto de uma pessoa errada: nome de uma palavra só (apelido/nick) exige igualdade exata com o título do artigo (não vale "começa com"), e o título é revalidado depois de resolver redirecionamentos — isso já pegou e corrigiu uns erros grosseiros numa primeira versão (ex: "Gaba" casando com a página do neurotransmissor GABA, "Adauto" com um ex-governador homônimo). A maioria dos influencers de nicho não tem página na Wikipedia; pra esses continua sem foto, com o círculo de iniciais. Reroda sozinho sem duplicar trabalho (marca `wikipediaCheckedAt`, só reconsulta depois de 90 dias ou se ainda não achou foto).
- **Etapa 3, contas e avisos**: login com Google (sem exigir conta logo de cara; ao entrar, migrar o que estava no localStorage), notificações (push, e-mail ou WhatsApp).

## Variáveis de ambiente (a partir da etapa 2)

Ficam em `.env.local` (nunca commitar) e em Vercel → Settings → Environment Variables.

```
DATABASE_URL=
YOUTUBE_API_KEY=
GOOGLE_API_KEY= # Gemini API (ai.google.dev, nível gratuito) — usado pelo coletor de notícias
TWITCH_CLIENT_ID=
TWITCH_CLIENT_SECRET=
CRON_SECRET=
# etapa 3
AUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
# depois
X_BEARER_TOKEN=
```

## Próxima tarefa

Etapa 1 (portar o protótipo) e os três coletores (YouTube, Wikipedia, notícias) já estão feitos e rodando manualmente. O que falta:
- Automatizar os coletores com **Vercel Schedules** em vez de rodar `pnpm collect:*` na mão.
- Catálogo de influencers ainda crescendo (cota do YouTube Data API é de 100 buscas/dia).
