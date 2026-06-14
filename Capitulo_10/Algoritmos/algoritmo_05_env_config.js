// Algoritmo 5: Configuracion con Variables de Entorno
// Descripcion: Manejo profesional de configuracion por ambiente
// Requiere: npm install dotenv

require('dotenv').config();

// ===== CONFIGURACION =====

const config = {
    // Servidor
    server: {
        port: parseInt(process.env.PORT) || 3000,
        nodeEnv: process.env.NODE_ENV || 'development',
        isDevelopment: (process.env.NODE_ENV || 'development') === 'development',
        isProduction: process.env.NODE_ENV === 'production',
        apiVersion: process.env.API_VERSION || 'v1'
    },

    // Base de datos
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        name: process.env.DB_NAME || 'academia_db',
        connectionLimit: parseInt(process.DB_POOL_SIZE) || 10,
        // Helper para mostrar config sin password
        toSafeString() {
            return `${this.user}@${this.host}:${this.port}/${this.name}`;
        }
    },

    // JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'cambiar_en_produccion',
        expiresIn: process.env.JWT_EXPIRES || '24h',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh_secret'
    },

    // CORS
    cors: {
        origins: process.env.CORS_ORIGINS 
            ? process.env.CORS_ORIGINS.split(',') 
            : ['http://localhost:3000', 'http://localhost:5173'],
        credentials: process.env.CORS_CREDENTIALS === 'true'
    },

    // Upload
    upload: {
        maxSize: parseInt(process.env.UPLOAD_MAX_SIZE) || 5 * 1024 * 1024,
        path: process.env.UPLOAD_PATH || 'uploads/',
        allowedTypes: process.env.UPLOAD_TYPES 
            ? process.env.UPLOAD_TYPES.split(',') 
            : ['image/jpeg', 'image/png', 'image/webp']
    },

    // Logging
    log: {
        level: process.env.LOG_LEVEL || (this.server.isDevelopment ? 'debug' : 'info'),
        file: process.env.LOG_FILE || 'logs/app.log'
    }
};

// Validacion de configuracion critica
function validarConfig() {
    const errores = [];

    if (config.server.isProduction) {
        if (config.jwt.secret === 'cambiar_en_produccion') {
            errores.push('JWT_SECRET debe cambiarse en produccion');
        }
        if (config.database.password === '') {
            errores.push('DB_PASSWORD no debe estar vacia en produccion');
        }
        if (!process.env.JWT_SECRET) {
            errores.push('JWT_SECRET es requerido en produccion');
        }
    }

    if (errores.length > 0) {
        console.error('=== ERRORES DE CONFIGURACION ===');
        errores.forEach(e => console.error(`  - ${e}`));
        if (config.server.isProduction) {
            process.exit(1);
        }
    }

    return errores.length === 0;
}

// Mostrar configuracion
function mostrarConfig() {
    console.log('=== Configuracion Actual ===');
    console.log(`Entorno: ${config.server.nodeEnv}`);
    console.log(`Servidor: puerto ${config.server.port}`);
    console.log(`Base de datos: ${config.database.toSafeString()}`);
    console.log(`JWT expira en: ${config.jwt.expiresIn}`);
    console.log(`CORS origins: ${config.cors.origins.join(', ')}`);
    console.log(`Upload max: ${(config.upload.maxSize / 1024 / 1024).toFixed(0)}MB`);
}

// Ejemplo .env
const ejemploEnv = `
# === CONFIGURACION ===
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=academia_db

# JWT
JWT_SECRET=tu_clave_secreta_super_segura_2024
JWT_EXPIRES=24h
JWT_REFRESH_SECRET=otra_clave_secreta

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Upload
UPLOAD_MAX_SIZE=5242880
UPLOAD_PATH=uploads/
`;

module.exports = { config, validarConfig, mostrarConfig };

// Si se ejecuta directamente
if (require.main === module) {
    validarConfig();
    mostrarConfig();
    console.log('\n=== Ejemplo .env ===');
    console.log(ejemploEnv);
}
