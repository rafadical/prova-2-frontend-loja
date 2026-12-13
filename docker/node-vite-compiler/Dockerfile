# Compilador do Vite: resources/ (TypeScript + React) -> public/ (o public-volume que o Nginx serve)
FROM node:24

WORKDIR /app

COPY src/package*.json ./
RUN npm ci

COPY src/tsconfig.json src/vite.config.js ./
COPY src/resources/ ./resources/

# Não é servidor: compila e fica olhando os fontes (--watch); a pasta resources/ vem do compose
ENTRYPOINT ["npx", "vite", "build", "--watch"]
