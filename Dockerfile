# ---------- Stage 1: build ----------
FROM node:22-alpine AS build
WORKDIR /app

# Instala dependências (camada cacheada enquanto package*.json não mudar)
COPY package.json package-lock.json ./
RUN npm ci

# Copia o código e gera o build de produção (tsc -b && vite build)
COPY . .
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine AS runtime

# Config do Nginx com fallback de SPA (equivalente ao rewrite do vercel.json)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Arquivos estáticos gerados pelo Vite
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
