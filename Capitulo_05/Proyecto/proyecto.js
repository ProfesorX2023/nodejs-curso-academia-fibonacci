// Proyecto Capitulo 5: AuthSystem - Sistema de Autenticacion JWT Completo
// Nombre: AuthSystem
// Descripcion: Sistema completo de autenticacion con roles, middleware y proteccion de rutas
// Requiere: npm install express bcryptjs jsonwebtoken mysql2 dotenv

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
app.use(express.json());

// ===================== CONFIGURACION =====================

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'auth_system',
    connectionLimit: 10
});

const JWT_SECRET = process.env.JWT_SECRET || 'fibonacci_super_secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '24h';
const SALT_ROUNDS = 10;

// ===================== MIDDLEWARES =====================

// Middleware de autenticacion
async function autenticar(req, res, next) {
    try {
        const header = req.headers['authorization'];
        if (!header) return res.status(401).json({ ok: false, error: "Token no proporcionado" });

        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        // Verificar que el usuario aun existe en la BD
        const [usuarios] = await pool.query('SELECT id, nombre, email, rol, activo FROM usuarios WHERE id = ?', [decoded.id]);
        if (usuarios.length === 0) return res.status(401).json({ ok: false, error: "Usuario no encontrado" });
        if (!usuarios[0].activo) return res.status(401).json({ ok: false, error: "Usuario desactivado" });

        req.usuario = usuarios[0];
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ ok: false, error: "Token expirado" });
        }
        res.status(401).json({ ok: false, error: "Token invalido" });
    }
}

// Middleware de autorizacion por roles
function autorizar(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.usuario.rol)) {
            return res.status(403).json({
                ok: false,
                error: `Acceso denegado. Requiere rol: ${roles.join(' o ')}`,
                tuRol: req.usuario.rol
            });
        }
        next();
    };
}

// ===================== CONTROLADORES: AUTH =====================

const authController = {
    // Registro
    async register(req, res) {
        const conn = await pool.getConnection();
        try {
            const { nombre, email, password, rol = 'usuario' } = req.body;

            // Validaciones
            if (!nombre || !email || !password) {
                return res.status(400).json({ ok: false, error: "nombre, email y password son requeridos" });
            }
            if (password.length < 6) {
                return res.status(400).json({ ok: false, error: "Password minimo 6 caracteres" });
            }

            // Verificar email unico
            const [existente] = await conn.query('SELECT id FROM usuarios WHERE email = ?', [email]);
            if (existente.length > 0) {
                return res.status(409).json({ ok: false, error: "Email ya registrado" });
            }

            // Hash del password
            const hash = await bcrypt.hash(password, SALT_ROUNDS);

            // Insertar usuario
            const [resultado] = await conn.query(
                'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
                [nombre, email, hash, rol]
            );

            // Generar token
            const token = jwt.sign(
                { id: resultado.insertId, email, rol },
                JWT_SECRET,
                { expiresIn: JWT_EXPIRES }
            );

            res.status(201).json({
                ok: true,
                mensaje: "Usuario registrado exitosamente",
                token,
                usuario: { id: resultado.insertId, nombre, email, rol }
            });

        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        } finally {
            conn.release();
        }
    },

    // Login
    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ ok: false, error: "Email y password requeridos" });
            }

            // Buscar usuario
            const [usuarios] = await pool.query(
                'SELECT id, nombre, email, password, rol, activo FROM usuarios WHERE email = ?',
                [email]
            );

            if (usuarios.length === 0) {
                return res.status(401).json({ ok: false, error: "Credenciales invalidas" });
            }

            const usuario = usuarios[0];

            if (!usuario.activo) {
                return res.status(401).json({ ok: false, error: "Cuenta desactivada" });
            }

            // Verificar password
            const valido = await bcrypt.compare(password, usuario.password);
            if (!valido) {
                return res.status(401).json({ ok: false, error: "Credenciales invalidas" });
            }

            // Generar token
            const token = jwt.sign(
                { id: usuario.id, email: usuario.email, rol: usuario.rol },
                JWT_SECRET,
                { expiresIn: JWT_EXPIRES }
            );

            // Actualizar ultimo login
            await pool.query('UPDATE usuarios SET ultimo_login = NOW() WHERE id = ?', [usuario.id]);

            res.json({
                ok: true,
                mensaje: "Login exitoso",
                token,
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    rol: usuario.rol
                }
            });

        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    // Perfil
    async perfil(req, res) {
        try {
            const [usuarios] = await pool.query(
                'SELECT id, nombre, email, rol, fecha_registro, ultimo_login FROM usuarios WHERE id = ?',
                [req.usuario.id]
            );
            res.json({ ok: true, perfil: usuarios[0] });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    }
};

// ===================== CONTROLADORES: USUARIOS (Admin) =====================

const usuariosController = {
    async listar(req, res) {
        try {
            const [usuarios] = await pool.query(
                'SELECT id, nombre, email, rol, activo, fecha_registro, ultimo_login FROM usuarios ORDER BY id DESC'
            );
            res.json({ ok: true, total: usuarios.length, usuarios });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async cambiarRol(req, res) {
        try {
            const { id } = req.params;
            const { rol } = req.body;

            if (!['usuario', 'moderador', 'admin'].includes(rol)) {
                return res.status(400).json({ ok: false, error: "Rol invalido" });
            }

            await pool.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, id]);
            res.json({ ok: true, mensaje: `Rol actualizado a '${rol}'` });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async toggleActivo(req, res) {
        try {
            await pool.query('UPDATE usuarios SET activo = NOT activo WHERE id = ?', [req.params.id]);
            res.json({ ok: true, mensaje: "Estado actualizado" });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async eliminar(req, res) {
        try {
            await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
            res.json({ ok: true, mensaje: "Usuario eliminado" });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    }
};

// ===================== RUTAS =====================

// Auth publicas
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/perfil', autenticar, authController.perfil);

// Admin - Usuarios
app.get('/api/usuarios', autenticar, autorizar('admin'), usuariosController.listar);
app.put('/api/usuarios/:id/rol', autenticar, autorizar('admin'), usuariosController.cambiarRol);
app.put('/api/usuarios/:id/activar', autenticar, autorizar('admin'), usuariosController.toggleActivo);
app.delete('/api/usuarios/:id', autenticar, autorizar('admin'), usuariosController.eliminar);

// Ruta publica
app.get('/', (req, res) => {
    res.json({
        api: "AuthSystem",
        version: "1.0.0",
        autenticacion: "JWT con roles",
        endpoints: {
            publicos: ["POST /api/auth/register", "POST /api/auth/login"],
            protegidos: ["GET /api/auth/perfil"],
            admin: ["GET /api/usuarios", "PUT /api/usuarios/:id/rol", "DELETE /api/usuarios/:id"]
        },
        roles: ["usuario", "moderador", "admin"]
    });
});

app.listen(3000, () => console.log("AuthSystem en http://localhost:3000"));
