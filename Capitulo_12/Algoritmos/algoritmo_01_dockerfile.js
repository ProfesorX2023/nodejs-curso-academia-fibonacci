// Algoritmo 1: Docker y Docker Compose
// Descripcion: Containerizacion de la aplicacion Node.js

// ===== Dockerfile =====
/*
# Dockerfile
FROM node:18-alpine

# Crear directorio de la aplicacion
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar codigo fuente
COPY . .

# Exponer puerto
EXPOSE 3000

# Usuario no-root para seguridad
USER node

# Comando de inicio
CMD ["node", "server.js"]
*/

// ===== .dockerignore =====
/*
node_modules
npm-debug.log
.env
.git
.vscode
coverage
.nyc_output
uploads/*
!uploads/.gitkeep
*/

// ===== docker-compose.yml =====
/*
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DB_HOST=db
      - DB_USER=root
      - DB_PASSWORD=secret123
      - DB_NAME=ecommerce
      - JWT_SECRET=super_secret_key_change_in_production
      - CORS_ORIGINS=http://localhost:5173,https://tudominio.com
    depends_on:
      - db
      - redis
    volumes:
      - uploads:/app/uploads
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=secret123
      - MYSQL_DATABASE=ecommerce
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  mysql_data:
  redis_data:
  uploads:
*/

// ===== Comandos Docker utiles =====
const comandosDocker = `
# === COMANDOS DOCKER ===

# Construir imagen
docker build -t mi-app-node .

# Ejecutar contenedor
docker run -p 3000:3000 --env-file .env mi-app-node

# Docker Compose - Iniciar todo
docker-compose up -d

# Ver logs
docker-compose logs -f app

# Escalar servicios
docker-compose up -d --scale app=3

# Detener
docker-compose down

# Detener y eliminar volumenes
docker-compose down -v

# Reconstruir
docker-compose up -d --build

# Ver contenedores
docker ps

# Entrar al contenedor
docker exec -it <container_id> /bin/sh
`;

console.log(comandosDocker);
