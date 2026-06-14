// Algoritmo 3: PM2 - Administrador de Procesos
// Descripcion: Configuracion de PM2 para produccion
// Requiere: npm install -g pm2

// ecosystem.config.js
module.exports = {
    apps: [
        {
            name: 'api-fibonacci',
            script: './server.js',
            instances: 'max',           // Usar todos los cores disponibles
            exec_mode: 'cluster',       // Modo cluster para balanceo de carga

            // Variables de entorno
            env: {
                NODE_ENV: 'development',
                PORT: 3000,
                DB_HOST: 'localhost',
                DB_NAME: 'academia_dev'
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: 3000,
                DB_HOST: 'db.prod.server',
                DB_NAME: 'academia_prod',
                JWT_SECRET: 'clave_super_secreta_produccion'
            },
            env_staging: {
                NODE_ENV: 'staging',
                PORT: 3000,
                DB_NAME: 'academia_staging'
            },

            // Logs
            log_file: './logs/combined.log',
            out_file: './logs/out.log',
            error_file: './logs/error.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,

            // Reinicio automatico
            autorestart: true,
            max_restarts: 10,
            min_uptime: '10s',

            // Memoria
            max_memory_restart: '500M',

            // Health check
            listen_timeout: 10000,
            kill_timeout: 5000,
            wait_ready: true,

            // Monitoreo
            monitoring: true,

            // Como sabe PM2 que la app esta lista
            // En tu server.js, agregar: process.send('ready') cuando este listo
        }
    ],

    // Deployment (opcional)
    deploy: {
        production: {
            user: 'deploy',
            host: 'mi-servidor.com',
            ref: 'origin/main',
            repo: 'git@github.com:usuario/proyecto.git',
            path: '/var/www/produccion',
            'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
            'pre-setup': 'apt update && apt install git',
            'post-setup': 'ls -la'
        },
        staging: {
            user: 'deploy',
            host: 'staging.mi-servidor.com',
            ref: 'origin/develop',
            repo: 'git@github.com:usuario/proyecto.git',
            path: '/var/www/staging',
            'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env staging'
        }
    }
};

// ===== COMANDOS PM2 =====
const pm2Comandos = `
# === COMANDOS PM2 ===

# Iniciar
pm2 start ecosystem.config.js

# Iniciar en produccion
pm2 start ecosystem.config.js --env production

# Lista de procesos
pm2 list
pm2 status

# Monitoreo en tiempo real
pm2 monit

# Logs
pm2 logs
pm2 logs api-fibonacci
pm2 logs --lines 100

# Reiniciar
pm2 restart api-fibonacci
pm2 reload api-fibonacci    # Sin downtime (cluster mode)

# Detener
pm2 stop api-fibonacci
pm2 delete api-fibonacci

# Guardar configuracion (inicia automaticamente al boot)
pm2 save
pm2 startup

# Info del proceso
pm2 describe api-fibonacci
pm2 show api-fibonacci

# Escalar (agregar instancias)
pm2 scale api-fibonacci +2

# Modo fork (un solo proceso)
pm2 start server.js --name api --fork
`;

console.log(pm2Comandos);
