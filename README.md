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

O front chama `/api/...` no mesmo domínio. Em dev, o proxy do Vite (`vite.config.ts`)
repassa para o backend em `http://localhost:8082` (Docker Compose), sem depender de CORS.
`VITE_API_URL` só é necessária para apontar para outra API (ver `.env.example`).

# Produção (Docker)

O `Dockerfile` gera o build com Node 22 e serve o `dist/` com nginx na porta 80
do container. O nginx (`nginx/default.conf.template`) repassa `/api/*` para
`API_UPSTREAM`, então o front fala com o backend pelo mesmo domínio.

- `API_UPSTREAM` é lido ao subir o container (variável de ambiente). Aponte para o
  backend na mesma rede Docker, ex.: `http://riviera-backend:8080` (nome do serviço e
  porta **interna** do container). Nunca use `localhost`: dentro do container ele é o nginx.
- `VITE_API_URL` entra no bundle durante o build (`--build-arg`). Deixe vazia para usar o
  proxy `/api`; se apontar para a API direto, o domínio do front precisa estar em
  `CORS_ORIGINS` do backend.

```shell
docker build -t riviera-front .
docker run -d --name riviera-front -e API_UPSTREAM=http://riviera-backend:8080 -p 8080:80 riviera-front
```

# Como instalar

```shell
  - npm install
  - npm run dev
```
