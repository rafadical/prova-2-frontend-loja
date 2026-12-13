# Vite em modo desenvolvimento (HMR): http://localhost:5172 (perfil "dev" do compose)
FROM node:24

WORKDIR /app

COPY src/package*.json ./
RUN npm ci

COPY src/tsconfig.json src/vite.config.js ./
COPY src/resources/ ./resources/

EXPOSE 5172

ENTRYPOINT ["npx", "vite", "--host", "0.0.0.0", "--port", "5172"]
