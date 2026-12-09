# Riviera Inn -> Controle diário de entradas e saídas

Front-end do controle diário do Riviera Inn, integrado à API REST (Spring Boot + JWT).
Digitaliza a ficha de papel "Controle diário de entradas e saídas": quarto, entrada,
hóspede, saída, valor, consumo e forma de pagamento, com os totais calculados pelo backend.

# Tecnologias usadas

- React query

- Jotai

- Material UI (+ MUI X DataGrid)

- Tailwind

# API

Por padrão o front chama `http://localhost:8082` (backend via Docker Compose).
Para outro endereço, defina `VITE_API_URL` (ex.: num `.env.local`):

```shell
VITE_API_URL=http://localhost:8082
```

A origem do front (ex.: `http://localhost:5173`) precisa estar em `CORS_ORIGINS` no `.env` do backend.

# Como instalar

```shell
  - npm install
  - npm run dev
```
