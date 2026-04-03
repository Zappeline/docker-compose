# Docker Compose - Backend + Banco de Dados

Projeto com dois containers interligados via Docker Network, com persistência usando Docker Volume.

## Arquitetura

```
┌─────────────────────────────────────────┐
│            app-network (bridge)         │
│                                         │
│  ┌──────────────┐    ┌───────────────┐  │
│  │   backend    │───▶│      db       │  │
│  │  Node/Express│    │  PostgreSQL   │  │
│  │  porta 3000  │    │               │  │
│  └──────────────┘    └───────┬───────┘  │
│                              │          │
└──────────────────────────────┼──────────┘
                               │
                        ┌──────▼──────┐
                        │   db-data   │
                        │  (volume)   │
                        └─────────────┘
```

- `backend`: API Node.js + Express
- `db`: PostgreSQL 15
- `app-network`: Docker Network bridge conectando os dois containers
- `db-data`: Docker Volume para persistência dos dados

## Como rodar

```bash
docker-compose up --build
```

## Endpoints

| Método | Rota     | Descrição              |
|--------|----------|------------------------|
| GET    | /itens   | Lista todos os itens   |
| POST   | /itens   | Cria um novo item      |

### Exemplo POST

```bash
curl -X POST http://localhost:3000/itens \
  -H "Content-Type: application/json" \
  -d '{"name": "meu item"}'
```
