// Algoritmo 3: Endpoints de Registro y Login
// Descripcion: Implementa flujo completo de autenticacion con Express

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const SECRET = 'fibonacci_secret';
const SALT_ROUNDS = 10;

// "Base de datos" de usuarios
const usuarios = [];

// ===== ENDPOINT: REGISTRO =====
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        // Validaciones
        if (!nombre || !email || !password) {
            return res.status(400).json({ ok: false, error: "Todos los campos son requeridos" });
        }
        if (password.length < 6) {
            return res.status(400).json({ ok: false, error: "Password minimo 6 caracteres" });
        }

        // Verificar email unico
        if (usuarios.find(u => u.email === email)) {
            return res.status(409).json({ ok: false, error: "Email ya registrado" });
        }

        // Encriptar password
        const hash = await bcrypt.hash(password, SALT_ROUNDS);

        // Crear usuario
        const usuario = {
            id: usuarios.length + 1,
            nombre,
            email,
            password: hash, // Guardar hash, NUNCA el password en texto plano
            rol: 'usuario',
            creadoEn: new Date().toISOString()
        };

        usuarios.push(usuario);

        // Generar token
        const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
            SECRET,
            { expiresIn: '24h' }
        );

        // Responder sin enviar el password
        const { password: _, ...usuarioSeguro } = usuario;
        res.status(201).json({
            ok: true,
            mensaje: "Usuario registrado exitosamente",
            token,
            usuario: usuarioSeguro
        });

    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
});

// ===== ENDPOINT: LOGIN =====
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ ok: false, error: "Email y password son requeridos" });
        }

        // Buscar usuario
        const usuario = usuarios.find(u => u.email === email);
        if (!usuario) {
            return res.status(401).json({ ok: false, error: "Credenciales invalidas" });
        }

        // Verificar password
        const valido = await bcrypt.compare(password, usuario.password);
        if (!valido) {
            return res.status(401).json({ ok: false, error: "Credenciales invalidas" });
        }

        // Generar token
        const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
            SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...usuarioSeguro } = usuario;
        res.json({
            ok: true,
            mensaje: "Login exitoso",
            token,
            usuario: usuarioSeguro
        });

    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
});

// ===== ENDPOINT: PERFIL =====
app.get('/api/auth/perfil', verificarToken, (req, res) => {
    const usuario = usuarios.find(u => u.id === req.usuario.id);
    if (!usuario) return res.status(404).json({ ok: false, error: "Usuario no encontrado" });

    const { password, ...seguro } = usuario;
    res.json({ ok: true, perfil: seguro });
});

// ===== MIDDLEWARE DE VERIFICACION =====
function verificarToken(req, res, next) {
    const header = req.headers['authorization'];
    if (!header) return res.status(401).json({ ok: false, error: "Token requerido" });

    const token = header.split(' ')[1]; // "Bearer <token>"
    if (!token) return res.status(401).json({ ok: false, error: "Formato: Bearer <token>" });

    try {
        const decoded = jwt.verify(token, SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        res.status(401).json({ ok: false, error: "Token invalido o expirado" });
    }
}

app.listen(3000, () => console.log("Auth API en http://localhost:3000"));
