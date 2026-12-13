# Modelo de dados · Loja

Quatro tabelas de entidades e uma pivô:

- `users`: o usuário. A senha fica só como hash bcrypt.
- `stores`: as lojas. Cada loja é também uma **sala do chat**.
- `products`: os produtos. A imagem fica em `picture`.
- `user_stores`: a pivô da N×N.
- `messages`: as mensagens do chat.

| Relação | Tipo | Como |
| --- | --- | --- |
| usuário → produtos | **1×N** | `products.id_user` → `users.id` (o vendedor) |
| usuário ↔ loja | **N×N** | pivô `user_stores` (`id_user`, `id_store`), Model `UserStoreModel`: "lojas que eu sigo" |
| loja → mensagens | 1×N | `messages.id_store` → `stores.id` (a sala) |
| usuário → mensagens | 1×N | `messages.id_user` → `users.id` (o autor) |

```mermaid
erDiagram
    users ||--o{ products : "vende (1×N)"
    users ||--o{ user_stores : "segue"
    stores ||--o{ user_stores : "é seguida"
    stores ||--o{ messages : "sala do chat"
    users ||--o{ messages : "escreve"

    users {
        int id PK
        varchar name
        varchar email UK
        text password "hash bcrypt, nunca sai na API"
        timestamptz created_at
        timestamptz updated_at
    }

    stores {
        int id PK
        varchar name
        text description
        varchar city
        timestamptz created_at
        timestamptz updated_at
    }

    products {
        int id PK
        int id_user FK "vendedor"
        varchar name
        text description
        numeric price
        text picture "IMAGEM: nome do arquivo no products-volume"
        timestamptz created_at
        timestamptz updated_at
    }

    user_stores {
        int id PK
        int id_user FK
        int id_store FK
        timestamptz created_at
    }

    messages {
        int id PK
        int id_store FK "a sala"
        int id_user FK "o autor"
        text text
        timestamptz created_at
    }
```

## Elasticsearch

O índice é o `products`, com os campos `name`, `description`, `price` e `seller` (o nome do vendedor).

- O id do documento é o id do Postgres.
- Nenhum dado do usuário além do nome do vendedor entra no índice: nem e-mail, nem senha.
- Quem escreve no índice é só o `SyncElasticJob`.
