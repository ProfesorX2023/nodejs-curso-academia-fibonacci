// Algoritmo 4: Middlewares Personalizados
// Descripcion: Crea middlewares para logging, autenticacion basica y manejo de errores

const express = require('express');
const app = express();
app.use(express.json());

// ===== MIDDLEWARE 1: Logger de peticiones =====
app.use((req, res, next) => {
    const ahora = new Date().toISOString();
    console.log(`[${ahora}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next(); // Pasa al siguiente middleware/ruta
});

// ===== MIDDLEWARE 2: Contador de visitas =====
let visitas = 0;
app.use((req, res, next) => {
    visitas++;
    req.numeroVisita = visitas;
    next();
});

// ===== MIDDLEWARE 3: Auth basica por token en header =====
const TOKEN_SECRETO = "fibo2024";

function verificarToken(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: "Token requerido en header 'Authorization'" });
    }
    if (token !== `Bearer ${TOKEN_SECRETO}`) {
        return res.status(403).json({ error: "Token invalido" });
    }
    next();
}

// ===== RUTAS =====
app.get('/', (req, res) => {
    res.json({ 
        mensaje: "Bienvenido a la API con Middlewares",
        visita: req.numeroVisita 
    });
});

// Ruta publica
app.get('/publico', (req, res) => {
    res.json({ mensaje: "Este endpoint es publico", visita: req.numeroVisita });
});

// Ruta protegida
app.get('/privado', verificarToken, (req, res) => {
    res.json({ mensaje: "Acceso concedido a zona privada", visita: req.numeroVisita });
});

// Ruta de admin con doble verificacion
app.get('/admin', verificarToken, (req, res, next) => {
    // Middleware inline: verificar rol
    const rol = req.headers['x-rol'];
    if (rol !== 'admin') {
        return res.status(403).json({ error: "Se requiere rol de administrador" });
    }
    next();
}, (req, res) => {
    res.json({ 
        mensaje: "Panel de administracion",
        visitasTotales: visitas,
        servidor: "Node.js Express"
    });
});

// ===== MIDDLEWARE GLOBAL de errores (debe ir al final) =====
app.use((err, req, res, next) => {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(3000, () => console.log("Servidor con middlewares en http://localhost:3000"));
