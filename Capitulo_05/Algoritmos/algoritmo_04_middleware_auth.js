// Algoritmo 4: Middleware de Autorizacion por Roles
// Descripcion: Control de acceso basado en roles (RBAC)

const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const SECRET = 'fibonacci_secret';

// ===== MIDDLEWARES DE AUTORIZACION =====

// 1. Verificar token (autenticacion)
function autenticar(req, res, next) {
    const header = req.headers['authorization'];
    if (!header) return res.status(401).json({ ok: false, error: "Token requerido" });

    try {
        const token = header.split(' ')[1];
        req.usuario = jwt.verify(token, SECRET);
        next();
    } catch (error) {
        res.status(401).json({ ok: false, error: "Token invalido" });
    }
}

// 2. Autorizar por roles
function autorizar(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ ok: false, error: "Debes autenticarte primero" });
        }
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                ok: false,
                error: `Acceso denegado. Roles permitidos: ${rolesPermitidos.join(', ')}`,
                tuRol: req.usuario.rol
            });
        }
        next();
    };
}

// 3. Middleware combinado
function solo(...roles) {
    return [autenticar, autorizar(...roles)];
}

// ===== RUTAS DE EJEMPLO =====

// Publico - no requiere auth
app.get('/api/publico', (req, res) => {
    res.json({ mensaje: "Endpoint publico - cualquiera puede acceder" });
});

// Cualquier usuario autenticado
app.get('/api/perfil', autenticar, (req, res) => {
    res.json({ mensaje: "Tu perfil", usuario: req.usuario });
});

// Solo usuarios normales
app.get('/api/mis-pedidos', solo('usuario', 'admin'), (req, res) => {
    res.json({ mensaje: "Lista de tus pedidos", usuarioId: req.usuario.id });
});

// Solo administradores
app.get('/api/admin/usuarios', solo('admin'), (req, res) => {
    res.json({ mensaje: "Lista de todos los usuarios (solo admin)" });
});

app.delete('/api/admin/usuarios/:id', solo('admin'), (req, res) => {
    res.json({ mensaje: `Usuario ${req.params.id} eliminado (solo admin)` });
});

// Solo moderadores y admins
app.put('/api/admin/contenido/:id', solo('admin', 'moderador'), (req, res) => {
    res.json({ mensaje: `Contenido ${req.params.id} moderado por ${req.usuario.rol}` });
});

// Dashboard con datos sensibles
app.get('/api/admin/dashboard', solo('admin'), (req, res) => {
    res.json({
        mensaje: "Dashboard de administracion",
        estadisticas: {
            totalUsuarios: 150,
            totalVentas: 45000,
            usuariosActivos: 89,
            ingresosMensuales: 12000
        }
    });
});

// Ruta de prueba - generar token
app.get('/generar-token/:rol', (req, res) => {
    const token = jwt.sign(
        { id: 1, nombre: "Usuario Demo", email: "demo@test.com", rol: req.params.rol },
        SECRET,
        { expiresIn: '1h' }
    );
    res.json({ token, rol: req.params.rol });
});

app.listen(3000, () => console.log("Auth API con roles en http://localhost:3000"));
