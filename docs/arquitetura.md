# Arquitetura · Loja

Cada caixa abaixo é um serviço do `docker-compose.yml`.

- **edge-network** (fronteira): o que o navegador ou a IA alcança.
- **data-network** (dados): onde fica o estado e o trabalho. Nada desta rede é alcançado de fora.
- **Pontes**: os containers que precisam falar com as duas redes estão nas duas.

```mermaid
flowchart LR
    browser(["Navegador"])
    ia(["Harness da IA<br/>(Claude Code)"])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 publicada"]
        hmr["nodevitehmr-container<br/>:5172 (perfil dev)"]
    end

    subgraph bridge["nas DUAS redes (pontes)"]
        web["nodeweb-container<br/>_web.js · Controllers"]
        ws["nodewebsocket-container<br/>_websocket.js · Events"]
        mcp["nodemcp-container<br/>_mcp.js · Tools<br/>:3003 publicada"]
        grafana["grafana-container<br/>:3002 publicada"]
    end

    subgraph data["data-network (dados) · sem porta publicada"]
        wsave["nodeworkersavemessage-container<br/>_worker.js --queue save-message<br/>SaveMessageJob"]
        welastic["nodeworkersyncelastic-container<br/>_worker.js --queue sync-elastic<br/>SyncElasticJob"]
        cmd["nodecommand-container<br/>_command.js · Commands (efêmero)"]
        pg[("postgres-container")]
        es[("elasticsearch-container")]
        rabbit[("rabbitmq-container<br/>painel :15672")]
        redis[("redis-container")]
        prom["prometheus-container"]
    end

    vite["nodevitecompiler-container<br/>vite build --watch<br/>(sem rede)"]
    vol[("public-volume")]

    browser -- "http :8080" --> nginx
    ia -- "http :3003/mcp" --> mcp
    browser -- ":3002" --> grafana
    vite -- "escreve" --> vol
    vol -- "lê (ro)" --> nginx
    nginx -- "/api/" --> web
    nginx -- "/socket.io/" --> ws
    hmr -. "proxy /api e /socket.io" .-> web

    web --> pg
    web --> redis
    web --> es
    web -- "dispatch SyncElasticJob" --> rabbit
    ws -- "notify / fila dinâmica" --> rabbit
    ws -- "dispatch SaveMessageJob" --> rabbit
    ws -- "presença" --> redis
    ws -- "confere quem segue" --> pg
    mcp --> pg
    mcp --> es
    mcp --> redis
    rabbit -- "fila sync-elastic" --> welastic --> es
    rabbit -- "fila save-message" --> wsave --> pg
    cmd --> pg
    cmd -- "reindex" --> rabbit
    prom -- "pull /metrics" --> web
    grafana --> prom
```

## Os 5 entrypoints

| Entrypoint | Container | Unidade de execução | Pasta | Loader |
| --- | --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller (+ Middleware) | `src/app/Http/Controllers` | `routes/router.js` |
| `_websocket.js` | `nodewebsocket-container` | Event (`createEvent`) | `src/app/Events/Chat` | `utils/loadEvents.js` |
| `_worker.js --queue <fila>` | `nodeworkersavemessage-container`, `nodeworkersyncelastic-container` | Job (`createJob`) | `src/app/Jobs` | `utils/loadJobs.js` |
| `_command.js` | `nodecommand-container` (efêmero) | Command | `src/app/Commands` | `utils/loadCommands.js` |
| `_mcp.js` | `nodemcp-container` | Tool (`createTool`) | `src/app/Tools` | `utils/loadTools.js` |

A regra de negócio fica em `src/app/Services` e é compartilhada:

- O `ProductService` atende os Controllers da vitrine, de "meus produtos" e da busca, e também a Tool `buscar_produtos`.
- O `ProductElasticService` é usado pelo `SyncElasticJob` para indexar e pelo `ProductService` para buscar.
- O `FollowService` atende os Controllers de `/me/stores` e o Event `chat:join`.
- O `MessageService` atende o `SaveMessageJob`, o Controller do histórico e a Tool `ultimas_mensagens_da_loja`.

## O caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant N as nginx
    participant W as nodewebsocket (Event chat:message)
    participant X as RabbitMQ exchange "notifications" (fanout)
    participant Q as fila dinâmica de cada servidor websocket
    participant S as fila save-message
    participant K as nodeworkersavemessage (SaveMessageJob)
    participant P as Postgres
    participant B as Navegador B (mesma sala)

    A->>N: socket.emit("chat:message", { roomId, text }) + cookie no handshake
    N->>W: /socket.io/ (Upgrade)
    W->>X: notify("chat:message", { roomId, userId do token, name, text, sentAt })
    W->>S: SaveMessageJob.dispatch({ roomId, userId, text, sentAt })
    X->>Q: cópia para a fila de CADA servidor websocket
    Q->>A: io.to("store:roomId").emit(...)
    Q->>B: io.to("store:roomId").emit(...)
    S->>K: consome o Job
    K->>P: INSERT INTO messages
```

## Portas publicadas no host

| Porta | Container | Por quê |
| --- | --- | --- |
| 8080 | nginx | a aplicação |
| 3003 | nodemcp | o harness da IA conecta em `/mcp` |
| 3002 | grafana | os painéis |
| 15672 | rabbitmq | **só o painel** de gerenciamento, para ver as filas `save-message` e `sync-elastic`. A 5672 (AMQP) não é publicada |
| 5172 | nodevitehmr | **só no perfil `dev`** (`docker compose --profile dev up -d`): o Vite com HMR para desenvolver. Não sobe no `docker compose up` normal |

Postgres, Elasticsearch, Redis, a porta AMQP do RabbitMQ e o Prometheus não têm `ports:` no compose.
