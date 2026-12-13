# Uma imagem para todos os entrypoints Node (_web, _websocket, _worker, _command, _mcp):
# cada container escolhe o seu no "command" do docker-compose.yml
FROM node:24

WORKDIR /app

# node_modules em tempo de build; o código entra pelo volume ./src:/app do compose
COPY src/package*.json ./
RUN npm ci --omit=dev
