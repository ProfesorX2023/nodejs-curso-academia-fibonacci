// Algoritmo 5: Sistema de Refresh Tokens
// Descripcion: Implementa tokens de refresco para mantener sesiones activas

const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const ACCESS_SECRET = 'access_secret_corto';
const REFRESH_SECRET = 'refresh_secret_largo';
const ACCESS_EXPIRES = '15m';    // Token de acceso corto
const REFRESH_EXPIRES = '7d';    // Token de refresco largo

// Almacenamiento de refresh tokens (en produccion: Redis o DB)
const refreshTokensDB = new Set();

// ===== FUNCIONES =====

function generarAccessToken(usuario) {
    return jwt.sign(
        { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
        ACCESS_SECRET,
        { expiresIn: ACCESS_EXPIRES }
    );
}

function generarRefreshToken(usuario) {
    return jwt.sign(
        { id: usuario.id, tipo: 'refresh' },
        REFRESH_SECRET,
        { expiresIn: REFRESH_EXPIRES }
    );
}

// ===== ENDPOINTS =====

// Login - genera ambos tokens
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    // Simulacion de validacion
    if (email !== 'test@test.com' || password !== '123456') {
        return res.status(401).json({ ok: false, error: "Credenciales invalidas" });
    }

    const usuario = { id: 1, nombre: "Carlos Mendez", rol: "usuario" };

    const accessToken = generarAccessToken(usuario);
    const refreshToken = generarRefreshToken(usuario);

    refreshTokensDB.add(refreshToken); // Guardar refresh token

    res.json({
        ok: true,
        accessToken,
        refreshToken,
        tipoToken: "Bearer",
        expiraEn: "15 minutos"
    });
});

// Refresh - obtener nuevo access token
app.post('/api/auth/refresh', (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(401).json({ ok: false, error: "Refresh token requerido" });
    }

    // Verificar que el token esta en nuestra DB
    if (!refreshTokensDB.has(refreshToken)) {
        return res.status(403).json({ ok: false, error: "Refresh token invalido o revocado" });
    }

    try {
        const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
        const usuario = { id: decoded.id, nombre: "Carlos Mendez", rol: "usuario" };

        const nuevoAccessToken = generarAccessToken(usuario);

        res.json({
            ok: true,
            accessToken: nuevoAccessToken,
            mensaje: "Token de acceso renovado"
        });

    } catch (error) {
        res.status(403).json({ ok: false, error: "Refresh token expirado" });
    }
});

// Logout - revocar refresh token
app.post('/api/auth/logout', (req, res) => {
    const { refreshToken } = req.body;
    refreshTokensDB.delete(refreshToken);
    res.json({ ok: true, mensaje: "Sesion cerrada" });
});

// Ruta protegida
app.get('/api/protegido', (req, res) => {
    const header = req.headers['authorization'];
    if (!header) return res.status(401).json({ ok: false, error: "Token requerido" });

    try {
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, ACCESS_SECRET);
        res.json({ ok: true, mensaje: "Acceso permitido", usuario: decoded });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ ok: false, error: "Token expirado. Usa /api/auth/refresh" });
        }
        res.status(401).json({ ok: false, error: "Token invalido" });
    }
});

app.listen(3000, () => console.log("API con refresh tokens en http://localhost:3000"));
