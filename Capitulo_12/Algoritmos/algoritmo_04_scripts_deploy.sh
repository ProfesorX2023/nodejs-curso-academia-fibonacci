#!/bin/bash
# Algoritmo 4: Scripts de Deploy Automatizado
# Descripcion: Scripts para automatizar el deploy en produccion

# ===== deploy.sh - Deploy completo =====

#!/bin/bash
set -e  # Detener si hay error

# Colores
ROJO='\033[0;31m'
VERDE='\033[0;32m'
AMARILLO='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${AMARILLO}=== Deploy de Academia Fibonacci API ===${NC}"

# Variables
APP_NAME="api-fibonacci"
DEPLOY_DIR="/var/www/api"
BACKUP_DIR="/var/backups/api"
LOG_DIR="/var/log/api"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${AMARILLO}[1/7] Verificando prerequisitos...${NC}"
command -v node >/dev/null 2>&1 || { echo -e "${ROJO}Node.js no esta instalado${NC}"; exit 1; }
command -v pm2 >/dev/null 2>&1 || { echo -e "${ROJO}PM2 no esta instalado${NC}"; exit 1; }

echo -e "${AMARILLO}[2/7] Creando backup...${NC}"
mkdir -p $BACKUP_DIR
if [ -d "$DEPLOY_DIR" ]; then
    tar -czf "$BACKUP_DIR/backup_$TIMESTAMP.tar.gz" -C "$DEPLOY_DIR" .
    echo -e "${VERDE}Backup creado: backup_$TIMESTAMP.tar.gz${NC}"
fi

echo -e "${AMARILLO}[3/7] Descargando codigo...${NC}"
cd $DEPLOY_DIR
git pull origin main

echo -e "${AMARILLO}[4/7] Instalando dependencias...${NC}"
npm ci --only=production

echo -e "${AMARILLO}[5/7] Ejecutando tests...${NC}"
npm test || { echo -e "${ROJO}Tests fallidos${NC}"; exit 1; }

echo -e "${AMARILLO}[6/7] Ejecutando migraciones de base de datos...${NC}"
npm run migrate

echo -e "${AMARILLO}[7/7] Reiniciando servicio...${NC}"
pm2 reload $APP_NAME --update-env

echo -e "${VERDE}=== Deploy completado exitosamente! ===${NC}"
echo -e "${VERDE}API corriendo en: http://localhost:3000${NC}"

# Mostrar status
pm2 status $APP_NAME

# ===== health-check.sh - Verificar salud del sistema =====

#!/bin/bash

API_URL="http://localhost:3000/health"
WEBHOOK_URL="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX"

# Verificar API
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $API_URL || echo "000")

if [ "$HTTP_STATUS" != "200" ]; then
    echo "[ERROR] API no responde. Status: $HTTP_STATUS"

    # Notificar por Slack (opcional)
    curl -X POST -H 'Content-type: application/json'         --data "{"text":"ALERTA: API caido. Status: $HTTP_STATUS"}"         $WEBHOOK_URL 2>/dev/null || true

    # Intentar reiniciar
    pm2 restart api-fibonacci
    exit 1
fi

# Verificar espacio en disco
DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -gt 85 ]; then
    echo "[WARNING] Uso de disco: ${DISK_USAGE}%"
fi

# Verificar memoria
MEMORY_USAGE=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
if [ "$MEMORY_USAGE" -gt 90 ]; then
    echo "[WARNING] Uso de memoria: ${MEMORY_USAGE}%"
fi

echo "[OK] Sistema saludable"
exit 0

# ===== backup-db.sh - Backup de base de datos =====

#!/bin/bash

DB_NAME="academia_db"
DB_USER="root"
DB_PASS="$DB_PASSWORD"
BACKUP_DIR="/var/backups/db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

mkdir -p $BACKUP_DIR

# Crear backup
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > "$BACKUP_DIR/${DB_NAME}_$TIMESTAMP.sql.gz"

# Eliminar backups antiguos
find $BACKUP_DIR -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup creado: ${DB_NAME}_$TIMESTAMP.sql.gz"

# ===== setup-server.sh - Configuracion inicial del servidor =====

#!/bin/bash

echo "=== Configurando servidor ==="

# Actualizar sistema
apt update && apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Instalar PM2 y Nginx
npm install -g pm2
apt install -y nginx

# Instalar MySQL
apt install -y mysql-server
mysql_secure_installation

# Configurar firewall
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw allow 3000/tcp
ufw --force enable

# Crear usuario de deploy
useradd -m -s /bin/bash deploy
usermod -aG sudo deploy

# Crear directorios
mkdir -p /var/www/api
mkdir -p /var/log/api
mkdir -p /var/backups/api
chown -R deploy:deploy /var/www/api

echo "=== Servidor configurado ==="
