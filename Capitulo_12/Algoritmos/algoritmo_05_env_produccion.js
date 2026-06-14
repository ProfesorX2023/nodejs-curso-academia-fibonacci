// Algoritmo 5: Checklist de Produccion y Monitoreo
// Descripcion: Lista de verificacion y herramientas de monitoreo

const express = require('express');
const os = require('os');
const app = express();

// ===== HEALTH CHECK =====
app.get('/health', async (req, res) => {
    const salud = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        memory: {
            usado: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
            total: Math.round(os.totalmem() / 1024 / 1024) + ' MB',
            porcentaje: Math.round((process.memoryUsage().heapUsed / os.totalmem()) * 100) + '%'
        },
        system: {
            plataforma: os.platform(),
            cpus: os.cpus().length,
            carga: os.loadavg().map(n => n.toFixed(2)),
            tiempoEncendido: Math.round(os.uptime() / 3600) + ' horas'
        },
        checks: {
            database: await checkDatabase(),
            diskSpace: checkDiskSpace(),
            memory: process.memoryUsage().heapUsed < 400 * 1024 * 1024 ? 'ok' : 'warning'
        }
    };

    const statusCode = salud.checks.database === 'ok' ? 200 : 503;
    res.status(statusCode).json(salud);
});

async function checkDatabase() {
    try {
        // Simular check de DB
        // await db.query('SELECT 1');
        return 'ok';
    } catch {
        return 'error';
    }
}

function checkDiskSpace() {
    try {
        // En Linux: df -h
        return 'ok';
    } catch {
        return 'unknown';
    }
}

// ===== METRICAS (para Prometheus) =====
app.get('/metrics', (req, res) => {
    const uptime = process.uptime();
    const memory = process.memoryUsage();

    const metrics = `
# HELP node_uptime_seconds Tiempo de actividad
# TYPE node_uptime_seconds gauge
node_uptime_seconds ${uptime}

# HELP node_memory_usage_bytes Uso de memoria
# TYPE node_memory_usage_bytes gauge
node_memory_usage_bytes{type="heapUsed"} ${memory.heapUsed}
node_memory_usage_bytes{type="heapTotal"} ${memory.heapTotal}
node_memory_usage_bytes{type="rss"} ${memory.rss}

# HELP node_request_total Total de requests
# TYPE node_request_total counter
node_request_total{method="get",route="/health",status="200"} ${Math.floor(uptime * 10)}
`;

    res.type('text/plain').send(metrics);
});

// ===== CHECKLIST DE PRODUCCION =====
const checklistProduccion = `
==========================================
  CHECKLIST DE PRODUCCION
  Academia Fibonacci - Node.js API
==========================================

[ ] SEGURIDAD
  [ ] JWT_SECRET es fuerte y unico
  [ ] Passwords hasheados con bcrypt
  [ ] Rate limiting activado
  [ ] Headers de seguridad (Helmet)
  [ ] CORS configurado correctamente
  [ ] Variables sensibles en .env (no en codigo)
  [ ] HTTPS/TLS configurado
  [ ] Certificado SSL valido
  [ ] SQL Injection protegido (queries parametrizadas)
  [ ] XSS protegido (input sanitizado)

[ ] BASE DE DATOS
  [ ] Backups automaticos configurados
  [ ] Migraciones ejecutadas
  [ ] Indices creados en columnas frecuentes
  [ ] Pool de conexiones configurado
  [ ] Usuario DB con permisos minimos

[ ] SERVIDOR
  [ ] PM2 configurado con cluster mode
  [ ] Nginx como reverse proxy
  [ ] Logs rotativos (logrotate)
  [ ] Monitoreo de recursos (CPU/Memoria)
  [ ] Firewall configurado (UFW)
  [ ] Fail2ban activado
  [ ] SSL certificado (Let's Encrypt)

[ ] API
  [ ] Health check endpoint funciona
  [ ] Rate limiting activo
  [ ] Validacion de inputs
  [ ] Manejo de errores global
  [ ] Respuestas JSON consistentes
  [ ] Paginacion en listados
  [ ] Caching configurado (Redis)

[ ] MONITOREO
  [ ] Logs centralizados
  [ ] Alertas configuradas
  [ ] Dashboard de metricas
  [ ] Uptime monitoring (Pingdom/UptimeRobot)

[ ] DOCUMENTACION
  [ ] README actualizado
  [ ] API docs generadas
  [ ] .env.example actualizado
  [ ] Postman/Insomnia collection

[ ] DEPLOY
  [ ] Docker/Docker Compose listo
  [ ] CI/CD pipeline configurado
  [ ] Rollback plan definido
  [ ] Zero-downtime deploy
  [ ] Database migrations en CI
`;

// ===== MIDDLEWARE DE MONITOREO =====
function middlewareMonitoreo(req, res, next) {
    const inicio = Date.now();

    res.on('finish', () => {
        const duracion = Date.now() - inicio;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} - ${duracion}ms`);

        // Alertar si la respuesta tarda mucho
        if (duracion > 5000) {
            console.warn(`[SLOW] Request lento: ${req.method} ${req.path} (${duracion}ms)`);
        }
    });

    next();
}

app.use(middlewareMonitoreo);

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM recibido. Cerrando gracefully...');
    // Cerrar conexiones a DB
    // Cerrar servidor
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT recibido. Cerrando...');
    process.exit(0);
});

app.listen(3000, () => {
    console.log('Servidor de monitoreo en http://localhost:3000');
    console.log('Health: http://localhost:3000/health');
    console.log('Metrics: http://localhost:3000/metrics');
    console.log('');
    console.log(checklistProduccion);
});
