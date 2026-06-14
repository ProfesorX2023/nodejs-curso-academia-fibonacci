// Proyecto Capitulo 10: E-Commerce Backend Completo
// Nombre: EcommerceAPI
// Descripcion: Backend completo para tienda online con MVC, auth, MySQL
// Requiere: npm install express bcryptjs jsonwebtoken mysql2 dotenv cors multer express-validator

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// ===================== CONFIGURACION =====================
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce',
    connectionLimit: 10
});

const JWT_SECRET = process.env.JWT_SECRET || 'fibonacci_secret';
const SALT_ROUNDS = 10;

// ===================== MIDDLEWARES =====================

const autenticar = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ ok: false, error: 'Token requerido' });
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch {
        res.status(401).json({ ok: false, error: 'Token invalido' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.usuario.rol !== 'admin') return res.status(403).json({ ok: false, error: 'Solo administradores' });
    next();
};

const validar = (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ ok: false, errores: errores.array() });
    next();
};

// Upload config
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        /jpeg|jpg|png|webp/.test(file.mimetype) ? cb(null, true) : cb(new Error('Solo imagenes'));
    }
});

// ===================== AUTH =====================

app.post('/api/auth/registro', [
    body('nombre').notEmpty().isLength({ min: 3 }),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    validar
], async (req, res) => {
    try {
        const { nombre, email, password } = req.body;
        const [existe] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existe.length > 0) return res.status(409).json({ ok: false, error: 'Email ya registrado' });

        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        const [result] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, hash, 'usuario']
        );

        const token = jwt.sign({ id: result.insertId, email, rol: 'usuario' }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({ ok: true, token, usuario: { id: result.insertId, nombre, email, rol: 'usuario' } });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const [usuarios] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (usuarios.length === 0) return res.status(401).json({ ok: false, error: 'Credenciales invalidas' });

        const valido = await bcrypt.compare(password, usuarios[0].password);
        if (!valido) return res.status(401).json({ ok: false, error: 'Credenciales invalidas' });

        const token = jwt.sign({ id: usuarios[0].id, email, rol: usuarios[0].rol }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ ok: true, token, usuario: { id: usuarios[0].id, nombre: usuarios[0].nombre, email, rol: usuarios[0].rol } });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

app.get('/api/auth/perfil', autenticar, async (req, res) => {
    const [usuarios] = await pool.query('SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?', [req.usuario.id]);
    res.json({ ok: true, perfil: usuarios[0] });
});

// ===================== PRODUCTOS =====================

app.get('/api/productos', async (req, res) => {
    try {
        let sql = 'SELECT p.*, c.nombre AS categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE 1=1';
        const params = [];
        if (req.query.categoria) { sql += ' AND p.categoria_id = ?'; params.push(req.query.categoria); }
        if (req.query.buscar) { sql += ' AND p.nombre LIKE ?'; params.push(`%${req.query.buscar}%`); }
        if (req.query.minPrecio) { sql += ' AND p.precio >= ?'; params.push(req.query.minPrecio); }
        if (req.query.maxPrecio) { sql += ' AND p.precio <= ?'; params.push(req.query.maxPrecio); }

        const [productos] = await pool.query(sql + ' ORDER BY p.id DESC', params);
        res.json({ ok: true, productos });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

app.get('/api/productos/:id', async (req, res) => {
    try {
        const [productos] = await pool.query('SELECT p.*, c.nombre AS categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.id = ?', [req.params.id]);
        if (productos.length === 0) return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
        res.json({ ok: true, producto: productos[0] });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

app.post('/api/productos', autenticar, adminOnly, [
    body('nombre').notEmpty(),
    body('precio').isFloat({ min: 0 }),
    body('categoria_id').isInt(),
    validar
], async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock, categoria_id } = req.body;
        const [result] = await pool.query(
            'INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id) VALUES (?, ?, ?, ?, ?)',
            [nombre, descripcion || '', precio, stock || 0, categoria_id]
        );
        res.status(201).json({ ok: true, id: result.insertId });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

// ===================== CATEGORIAS =====================

app.get('/api/categorias', async (req, res) => {
    const [categorias] = await pool.query('SELECT c.*, (SELECT COUNT(*) FROM productos WHERE categoria_id = c.id) AS total_productos FROM categorias c');
    res.json({ ok: true, categorias });
});

// ===================== CARRITO =====================

app.get('/api/carrito', autenticar, async (req, res) => {
    const [items] = await pool.query(
        'SELECT ci.*, p.nombre, p.precio, p.imagen FROM carrito_items ci JOIN productos p ON ci.producto_id = p.id WHERE ci.usuario_id = ?',
        [req.usuario.id]
    );
    const total = items.reduce((sum, i) => sum + (i.precio * i.cantidad), 0);
    res.json({ ok: true, items, total });
});

app.post('/api/carrito', autenticar, async (req, res) => {
    try {
        const { producto_id, cantidad = 1 } = req.body;
        const [existe] = await pool.query('SELECT id, cantidad FROM carrito_items WHERE usuario_id = ? AND producto_id = ?', [req.usuario.id, producto_id]);

        if (existe.length > 0) {
            await pool.query('UPDATE carrito_items SET cantidad = cantidad + ? WHERE id = ?', [cantidad, existe[0].id]);
        } else {
            await pool.query('INSERT INTO carrito_items (usuario_id, producto_id, cantidad) VALUES (?, ?, ?)', [req.usuario.id, producto_id, cantidad]);
        }
        res.json({ ok: true, mensaje: 'Agregado al carrito' });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

// ===================== ORDENES =====================

app.post('/api/ordenes', autenticar, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Obtener items del carrito
        const [items] = await conn.query('SELECT ci.*, p.precio, p.stock FROM carrito_items ci JOIN productos p ON ci.producto_id = p.id WHERE ci.usuario_id = ?', [req.usuario.id]);
        if (items.length === 0) throw new Error('Carrito vacio');

        const total = items.reduce((sum, i) => sum + (i.precio * i.cantidad), 0);

        // Crear orden
        const [orden] = await conn.query('INSERT INTO ordenes (usuario_id, total, estado) VALUES (?, ?, ?)', [req.usuario.id, total, 'pendiente']);

        // Crear detalles y actualizar stock
        for (const item of items) {
            await conn.query('INSERT INTO orden_detalles (orden_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)', [orden.insertId, item.producto_id, item.cantidad, item.precio]);
            await conn.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [item.cantidad, item.producto_id]);
        }

        // Vaciar carrito
        await conn.query('DELETE FROM carrito_items WHERE usuario_id = ?', [req.usuario.id]);

        await conn.commit();
        res.status(201).json({ ok: true, orden_id: orden.insertId, total });
    } catch (e) {
        await conn.rollback();
        res.status(400).json({ ok: false, error: e.message });
    } finally {
        conn.release();
    }
});

app.get('/api/ordenes', autenticar, async (req, res) => {
    const [ordenes] = await pool.query('SELECT * FROM ordenes WHERE usuario_id = ? ORDER BY id DESC', [req.usuario.id]);
    res.json({ ok: true, ordenes });
});

// ===================== DASHBOARD ADMIN =====================

app.get('/api/admin/dashboard', autenticar, adminOnly, async (req, res) => {
    try {
        const [[ventas]] = await pool.query('SELECT COUNT(*) AS total_ordenes, SUM(total) AS ingresos FROM ordenes');
        const [[usuarios]] = await pool.query('SELECT COUNT(*) AS total FROM usuarios');
        const [[productos]] = await pool.query('SELECT COUNT(*) AS total FROM productos');
        const [recientes] = await pool.query('SELECT o.*, u.nombre AS usuario_nombre FROM ordenes o JOIN usuarios u ON o.usuario_id = u.id ORDER BY o.id DESC LIMIT 5');

        res.json({ ok: true, stats: { ventas, usuarios, productos }, ordenesRecientes: recientes });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

// ===================== INICIO =====================
app.get('/', (req, res) => {
    res.json({ api: 'EcommerceAPI', version: '1.0.0', endpoints: ['/api/auth', '/api/productos', '/api/categorias', '/api/carrito', '/api/ordenes', '/api/admin'] });
});

app.listen(3000, () => console.log('EcommerceAPI en http://localhost:3000'));
