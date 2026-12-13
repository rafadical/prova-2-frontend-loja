# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Rafael Maruca | 6322006 | https://github.com/rafadical | todo o projeto (grupo de 1): API, websocket, workers, MCP, Docker, observabilidade e as 9 views |

## Tema

Uma **loja online**: vendedores cadastram produtos com foto, as lojas têm um chat e os clientes seguem as lojas de que gostam.

- **Entidades:** usuário (`users`), produto (`products`) e loja (`stores`), além das mensagens do chat (`messages`).
- **Relação N×N:** usuário ↔ loja, pela pivô `user_stores` ("lojas que eu sigo"). Só quem segue a loja entra na sala do chat dela.
- **Relação 1×N:** usuário → produtos (o vendedor).
- **Imagem:** campo `picture` do produto.

Os detalhes estão nos diagramas: [docs/modelo.md](docs/modelo.md) e [docs/arquitetura.md](docs/arquitetura.md).

## Como rodar (do zero)

```sh
git clone https://github.com/rafadical/prova-2-frontend-loja.git
cd prova-2-frontend-loja
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

**Nenhuma variável do `.env` precisa ser preenchida.** O `.env.example` já funciona como está. Troque as senhas e o `JWT_SECRET` se for publicar em algum lugar.

Observações:

- **Primeira subida:**
  - O `up --build` baixa as imagens e instala as dependências, o que leva alguns minutos.
  - Os containers Node esperam o Postgres, o RabbitMQ, o Elasticsearch e o Redis ficarem *healthy*.
  - O `migrate` também espera o Postgres.
- **Container do Vite:** compila o site para o `public-volume` em alguns segundos. Se `/login` der 404 logo na primeira subida, espere uns 10 s e recarregue.
- **Comandos:**
  - O `nodecommand-container` é efêmero (perfil `command`): só roda com `docker compose run --rm`.
  - O `seed` apaga e recria os dados de teste.
  - O `reindex` despacha um `SyncElasticJob` por produto. Quem indexa é o worker da fila `sync-elastic`.
- **Para desenvolver com HMR** (opcional): `docker compose --profile dev up -d` sobe o Vite em http://localhost:5172.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha `admin`). O painel é "Loja · API, cache e jobs" |
| Painel do RabbitMQ | http://localhost:15672 (usuário e senha: `RABBITMQ_USER` e `RABBITMQ_PASSWORD` do `.env`; no `.env.example`, `loja` / `troque-esta-senha`) |
| Servidor MCP | http://localhost:3003/mcp |

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`

Outros usuários do seed, com a mesma senha:

- `ana@exemplo.com`
- `bruno@exemplo.com`
- `carla@exemplo.com`
- `diego@exemplo.com`

## As 9 views

| View | URL | O que faz |
| --- | --- | --- |
| V1 Login e cadastro | `/login` | login e "Criar uma conta"; grava o cookie `auth_token` |
| V2 Lista paginada | `/produtos` | a vitrine de produtos, com Anterior/Próxima e o selo `cache HIT/MISS` |
| V3 Meu perfil | `/perfil` | `GET /api/me` e `PUT /api/me`, com foco no nome (`useRef`) |
| V4 Upload de imagem | `/imagem` | foto do produto: preview, extensão recusada, envio e a imagem baixada como `blob` |
| V5 Entidade do usuário | `/meus-produtos` | CRUD de `/api/me/products` |
| V6 Outra entidade | `/lojas` | CRUD de `/api/stores`, paginado e com o selo do cache |
| V7 Relação N×N | `/seguindo` | caixas de seleção; associa (`POST /api/me/stores` com o array de ids) e desassocia, com `Promise.all` |
| V8 Busca | `/busca` | debounce de 300 ms e `GET /api/search/products?q=` (Elasticsearch, aceita erro de digitação) |
| V9 Chat da sala | `/chat` | escolhe uma loja que segue, entra (`chat:join`), conversa (`chat:message`) e vê "fulano está digitando…" (`chat:typing`) |

## Rotas da API (todas com o prefixo `/api`, que o Nginx repassa ao Node)

| Rota | Token? |
| --- | --- |
| `POST /login`, `POST /users` (cadastro) | não |
| `GET /me`, `PUT /me` | cookie |
| `GET/POST /me/products`, `PUT/DELETE /me/products/:id`, `POST /me/products/:id/image` | cookie |
| `GET /me/stores`, `POST /me/stores` `{ storeIds: [] }`, `DELETE /me/stores/:id` | cookie |
| `GET /products?page=&limit=` (cache), `GET /products/:id/image` | cookie |
| `GET /stores?page=&limit=` (cache), `GET/PUT/DELETE /stores/:id`, `POST /stores`, `GET /stores/:id/messages` | cookie |
| `GET /search/products?q=` | cookie |
| `GET /metrics` (fora do `/api`: o Nginx não repassa, só o Prometheus pela `data-network`) | rede interna |

## Como provar cada servidor

Os resultados abaixo foram copiados de uma execução real, num clone novo do repositório, seguindo os passos acima.

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect prova-2-frontend-loja_edge-network` e `..._data-network` | lista de containers de cada rede (abaixo) |
| Banco escondido | `nc -zv localhost 5432` (e 9200, 6379, 5672) | recusa |
| Volume de estáticos | `docker compose down -v && docker compose up -d` | o site volta sozinho (o Vite recompila no `public-volume`) |
| Fila e worker | `docker compose logs nodeworkersyncelastic-container` | o `SyncElasticJob` rodando |
| Websocket | duas abas, ou dois usuários, na mesma sala (`/chat`) | mensagem e "digitando…" nas duas |
| Elasticsearch | tela `/busca`, ou `curl` com o cookie | resultados, mesmo com erro de digitação |
| Cache Redis | `curl -i` na listagem duas vezes | `X-Cache: MISS` e depois `HIT` |
| MCP | `curl` do `tools/list` | as 3 Tools |
| Observabilidade | painel do Grafana | gráficos com tráfego |

### Redes

Nos nomes abaixo tirei o prefixo do projeto (`prova-2-frontend-loja-`) e o sufixo `-1` que o Compose acrescenta.

```text
$ docker network inspect prova-2-frontend-loja_edge-network --format '{{range .Containers}}{{.Name}} {{end}}'
grafana-container  nginx-container  nodemcp-container  nodeweb-container  nodewebsocket-container

$ docker network inspect prova-2-frontend-loja_data-network --format '{{range .Containers}}{{.Name}} {{end}}'
elasticsearch-container  grafana-container  nodemcp-container  nodeweb-container  nodewebsocket-container
nodeworkersavemessage-container  nodeworkersyncelastic-container  postgres-container  prometheus-container
rabbitmq-container  redis-container
```

Notas sobre a tabela 7.1:

- O `nodevitecompiler-container` não está em rede nenhuma (`network_mode: none`). Ele só escreve no `public-volume`.
- O `nodecommand-container` entra na `data-network` só enquanto roda.
- Nenhum container de dados (Postgres, RabbitMQ, Elasticsearch, Redis) está na `edge-network`.

### Os 4 testes da 7.1

```text
# 1. (acima) a lista de containers bate com a tabela

# 2. Do host: as portas de dados recusam (no Windows testei com o /dev/tcp do Git Bash, que equivale ao nc)
$ nc -zv localhost 5432   ->  recusada
$ nc -zv localhost 9200   ->  recusada
$ nc -zv localhost 6379   ->  recusada
$ nc -zv localhost 5672   ->  recusada

# 3. De dentro do Nginx (só na edge-network): nem acha o nome do banco
$ docker compose exec nginx-container nc -zv -w 3 postgres_host 5432
nc: bad address 'postgres_host'

# 4. De dentro do nodeweb (a ponte): conecta
$ docker compose exec nodeweb-container bash -c 'echo > /dev/tcp/postgres_host/5432 && echo conecta'
conecta
```

### Volume de estáticos

```text
$ docker compose down -v      # 23 recursos removidos, inclusive o public-volume
$ docker compose up -d
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/login
200
$ docker compose logs nodevitecompiler-container
built in 931ms.
```

Depois do `down -v` o banco também foi apagado: rode de novo `migrate`, `seed` e `reindex`.

### Fila, worker e Elasticsearch

A prova de que só o worker indexa:

1. Pare o worker da fila `sync-elastic`.
2. Crie um produto: a busca não o encontra.
3. Suba o worker de novo: ele consome o Job que ficou na fila e o produto aparece.

```text
$ docker compose stop nodeworkersyncelastic-container
$ curl -X POST .../api/me/products -d '{"name":"Patinete eletrico","price":1500}'   -> 201
$ curl .../api/search/products?q=patinete   -> {"total":0,"data":[]}
$ docker compose start nodeworkersyncelastic-container
$ curl .../api/search/products?q=patinete   -> {"total":1,"data":[{"name":"Patinete eletrico",...}]}

$ docker compose logs nodeworkersyncelastic-container
Produto 26 sincronizado no Elasticsearch: created
Job executado: SyncElasticJob

$ docker compose logs nodeworkersavemessage-container
Mensagem do usuário 2 na loja 1 salva no Postgres
Job executado: SaveMessageJob
```

Busca com erro de digitação (`multi_match` com `fuzziness: AUTO`):

```text
$ curl --cookie "auth_token=$TOKEN" "http://localhost:8080/api/search/products?q=tenis%20corida"
1: Tênis de corrida
$ curl --cookie "auth_token=$TOKEN" "http://localhost:8080/api/search/products?q=notbok"
2: Notebook 15 polegadas | Mochila escolar
```

Para pegar um token pelo terminal:

```sh
TOKEN=$(curl -s -d 'email=teste@exemplo.com&password=123456' http://localhost:8080/api/login | sed 's/.*"token":"\([^"]*\)".*/\1/')
```

### Cache Redis

```text
$ curl -s -o /dev/null -D - --cookie "auth_token=$TOKEN" "http://localhost:8080/api/products?page=1" | grep X-Cache
X-Cache: MISS
$ curl -s -o /dev/null -D - --cookie "auth_token=$TOKEN" "http://localhost:8080/api/products?page=1" | grep X-Cache
X-Cache: HIT
```

- O TTL é de 60 s.
- Todo `POST`, `PUT` e `DELETE` de produto ou loja apaga as chaves da listagem afetada, então a próxima listagem é `MISS` e já vem atualizada.
- As listagens com cache são `GET /api/products` e `GET /api/stores`.

### Segurança: cookie, API Contextual e `/metrics`

```text
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/me             -> 401 (sem cookie)
$ curl -s --cookie "auth_token=abc" http://localhost:8080/api/me                  -> {"error":"Token inválido"}
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/metrics            -> 404 (o Nginx só repassa /api/)
$ curl -X PUT --cookie ... /api/me/products/2  (produto de outro usuário)          -> {"error":"Produto não encontrado entre os seus"}
```

No websocket, uma conexão sem cookie é recusada no handshake ("Token ausente"). Um `chat:join` numa loja que o usuário não segue recebe `chat:error`: "Você precisa seguir esta loja para entrar no chat dela".

### Websocket (duas pessoas na mesma sala)

![Chat com duas pessoas na sala Tech Center](docs/prints/chat-duas-pessoas.jpg)

O que este print mostra:

- O "Usuário Teste", no navegador, e a "Ana Pereira", num segundo cliente, estão na sala da loja Tech Center.
- Os dois aparecem na lista "Online na sala".
- As mensagens chegam aos dois pela volta do exchange.
- O "digitando…" não aparece neste print, mas foi conferido na mesma tela: enquanto a Ana digitava, aparecia "Ana Pereira está digitando…", que some sozinho depois de 3 s.

### MCP

```text
$ curl -s -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
    -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' http://localhost:3003/mcp
buscar_produtos (termo, limite)
listar_lojas (pagina)
ultimas_mensagens_da_loja (loja_id, limite)

$ curl ... -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_produtos","arguments":{"termo":"fone","limite":2}}}'
{"total":1,"produtos":[{"id":4,"nome":"Fone de ouvido bluetooth","descricao":"Fone sem fio com cancelamento de ruído","preco":499,"vendedor":"Carla Mendes"}]}
```

**Perguntas feitas à IA** (Claude Code com o MCP conectado pelo `.mcp.json`, `{"mcpServers":{"loja":{"type":"http","url":"http://localhost:3003/mcp"}}}`):

| Pergunta | Tool que a IA escolheu | Resposta |
| --- | --- | --- |
| "Tem fone de ouvido à venda? Quanto custa?" | `buscar_produtos` `{ termo: "fone de ouvido" }` | Fone de ouvido bluetooth, R$ 499,00, vendido pela Carla Mendes |
| "O que os clientes perguntaram no chat da Tech Center?" | `listar_lojas` (para achar o id 1), depois `ultimas_mensagens_da_loja` `{ loja_id: 1 }` | se o notebook vem com Windows e se o mouse sem fio tem na cor preta |

As Tools reaproveitam os Services, sem regra copiada:

| Tool | Service que ela usa | Quem mais usa o mesmo Service |
| --- | --- | --- |
| `buscar_produtos` | `ProductService.search` | o Controller da busca |
| `listar_lojas` | `StoreService.list` (com o cache) | o Controller das lojas |
| `ultimas_mensagens_da_loja` | `MessageService.latest` | o Controller do histórico do chat |

### Observabilidade

![Painel do Grafana](docs/prints/grafana.jpg)

O painel "Loja · API, cache e jobs" é provisionado pelo arquivo `docker/grafana/provisioning/dashboards/loja.json`. Ele mostra:

- requisições por segundo por rota;
- taxa de erro (4xx e 5xx);
- taxa de acerto do cache por entidade;
- Jobs despachados (`jobs_dispatched_total`);
- latência p95.

Métricas próprias do `nodeweb`:

- `cache_hits_total{entity}`
- `cache_misses_total{entity}`
- `jobs_dispatched_total{job,queue}`
- `http_request_duration_seconds{method,route,status}`

O Prometheus coleta pela `data-network`, e o target `nodeweb` aparece como `up`.

![Vitrine com o selo cache HIT](docs/prints/vitrine-cache-hit.jpg)

## Onde está cada coisa

```text
docker-compose.yml          um command por container, duas redes, volumes nomeados, healthchecks
docker/                     Dockerfiles, Nginx (do curso), Prometheus e Grafana
src/_web.js _websocket.js _worker.js _command.js _mcp.js     os 5 entrypoints
src/app/Http/Controllers    Controllers finos (validam no Service, respondem)
src/app/Http/Middlewares    ParseCookies, Auth (único), Metrics, Error
src/app/Events/Chat         chat:join, chat:message, chat:typing (createEvent)
src/app/Jobs                SaveMessageJob (save-message), SyncElasticJob (sync-elastic)
src/app/Commands            migrate, migrate:rollback, seed, reindex
src/app/Tools               buscar_produtos, listar_lojas, ultimas_mensagens_da_loja (createTool)
src/app/Services            regra de negócio compartilhada
src/app/Models              User, Store, Product, UserStore (pivô), Message
src/utils                   createEvent/createJob/createTool, loaders, métricas, paginação
src/resources               Vite: as entradas .html e js/ (api, components, hooks, pages, types, utils)
docs/                       modelo.md, arquitetura.md e prints
```

### Tipagem e generics (frontend)

- `strict: true`, e `npx tsc --noEmit` passa sem erro (rode de dentro de `src/`, depois de `npm ci`).
- Não há `any` no código.
- Os tipos das entidades ficam em `src/resources/js/types/models.ts`: `User`, `Product`, `Store` e `Message`.
- Os tipos de entrada são derivados com `Pick`, `Omit` e `Partial`:
  - `UserCreate`
  - `UserUpdate`
  - `ProductInput`
  - `StoreInput`
- Generics:
  - `Paginated<T>`
  - `Cached<T>`
  - `useAxios<T>`
  - `useDebounce<T>`
  - o componente `Pagination<T>`
  - a fábrica `createCrudApi<T, TInput>(resource)`, que atende produtos e lojas
- Os eventos do websocket são tipados com `ClientToServerEvents` e `ServerToClientEvents`, em `types/chat.ts`, no `Socket<...>` do Socket.IO.

## O que não ficou pronto

- **Presença do chat:** a lista de quem está online fica no Redis, para funcionar com várias réplicas do websocket. Se uma réplica morrer sem desconectar os sockets, os nomes dela ficam na lista até essas pessoas saírem da sala.
- **Commits:** o grupo é de uma pessoa só, então todos os commits são do integrante 1.
