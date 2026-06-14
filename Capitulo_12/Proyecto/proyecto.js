# Proyecto Capitulo 12: Deploy en Produccion
# Nombre: FibonacciDeploy
# Descripcion: Configuracion completa para deploy en produccion

# Este proyecto incluye todos los archivos de configuracion necesarios
# para desplegar la aplicacion de la Academia Fibonacci en produccion.

# ============ ESTRUCTURA ============
#
# /
# ├── docker-compose.yml          # Orquestacion de servicios
# ├── Dockerfile                  # Imagen de la app Node.js
# ├── nginx/
# │   ├── nginx.conf              # Configuracion de Nginx
# │   └── ssl/                    # Certificados SSL
# ├── scripts/
# │   ├── deploy.sh               # Script de deploy
# │   ├── backup.sh               # Script de backup
# │   ├── health-check.sh         # Verificacion de salud
# │   └── setup-server.sh         # Configuracion inicial
# ├── ecosystem.config.js         # Configuracion de PM2
# ├── .env.example                # Variables de entorno de ejemplo
# └── .dockerignore               # Archivos ignorados por Docker

# ============================================
# docker-compose.yml - PRODUCCION
# ============================================

version: '3.8'

services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: fibonacci-api
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DB_HOST=mysql
      - DB_PORT=3306
      - DB_USER=root
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_NAME=academia_fibonacci
      - JWT_SECRET=${JWT_SECRET}
      - JWT_EXPIRES=24h
      - CORS_ORIGINS=${CORS_ORIGINS}
      - REDIS_URL=redis://redis:6379
    ports:
      - "3000:3000"
    depends_on:
      mysql:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    networks:
      - fibonacci-network
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  mysql:
    image: mysql:8.0
    container_name: fibonacci-mysql
    restart: unless-stopped
    environment:
      - MYSQL_ROOT_PASSWORD=${DB_PASSWORD}
      - MYSQL_DATABASE=academia_fibonacci
      - MYSQL_USER=app_user
      - MYSQL_PASSWORD=${DB_APP_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
      - ./backups:/backups
    networks:
      - fibonacci-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: fibonacci-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - fibonacci-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  nginx:
    image: nginx:alpine
    container_name: fibonacci-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./frontend/dist:/var/www/frontend:ro
      - ./uploads:/var/www/uploads:ro
    depends_on:
      - api
    networks:
      - fibonacci-network

volumes:
  mysql_data:
    driver: local
  redis_data:
    driver: local

networks:
  fibonacci-network:
    driver: bridge

# ============================================
# Dockerfile
# ============================================
# Guardar como: Dockerfile

# FROM node:18-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm ci --only=production && npm cache clean --force
# COPY . .
# RUN mkdir -p uploads logs
# EXPOSE 3000
# USER node
# CMD ["node", "server.js"]

# ============================================
# .env.example
# ============================================
# Guardar como: .env.example

# === SERVIDOR ===
# NODE_ENV=production
# PORT=3000

# === BASE DE DATOS ===
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=tu_password_seguro_aqui
# DB_APP_PASSWORD=password_para_app_user
# DB_NAME=academia_fibonacci

# === JWT ===
# JWT_SECRET=genera_una_clave_larga_y_aleatoria_de_al_menos_32_caracteres
# JWT_EXPIRES=24h

# === CORS ===
# CORS_ORIGINS=https://tudominio.com,https://www.tudominio.com

# ============================================
# ecosystem.config.js (para PM2 sin Docker)
# ============================================
# Guardar como: ecosystem.config.js

module.exports = {
  apps: [{
    name: 'fibonacci-api',
    script: './server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    max_memory_restart: '500M',
    autorestart: true
  }]
};

# ============================================
# init.sql - Base de datos inicial
# ============================================
# Guardar como: init.sql

-- Crear tablas
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('usuario', 'admin') DEFAULT 'usuario',
    activo BOOLEAN DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    ultimo_login DATETIME
);

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    slug VARCHAR(50) UNIQUE
);

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    categoria_id INT,
    imagen VARCHAR(255),
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS ordenes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    estado ENUM('pendiente', 'pagada', 'enviada', 'entregada', 'cancelada') DEFAULT 'pendiente',
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS orden_detalles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    orden_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (orden_id) REFERENCES ordenes(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE IF NOT EXISTS carrito_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT DEFAULT 1,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    UNIQUE KEY unique_cart (usuario_id, producto_id)
);

-- Insertar datos iniciales
INSERT INTO categorias (nombre, slug) VALUES 
    ('Tecnologia', 'tecnologia'),
    ('Hogar', 'hogar'),
    ('Deportes', 'deportes'),
    ('Libros', 'libros')
ON DUPLICATE KEY UPDATE nombre = nombre;

-- Crear usuario admin por defecto
-- Password: admin123 (cambiar en produccion!)
INSERT INTO usuarios (nombre, email, password, rol) VALUES 
    ('Administrador', 'admin@academia.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
ON DUPLICATE KEY UPDATE nombre = nombre;
