// Proyecto Capitulo 4: Biblioteca Digital API
// Nombre: BibliotecaAPI
// Descripcion: API REST completa para gestion de biblioteca con MySQL
// Requiere: npm install express mysql2 dotenv

const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ===================== CONEXION A MySQL =====================

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'biblioteca_db',
    port: process.env.DB_PORT || 3306,
    connectionLimit: 10,
    waitForConnections: true
});

// Middleware para verificar conexion
app.use(async (req, res, next) => {
    try {
        await pool.query('SELECT 1');
        next();
    } catch (error) {
        res.status(500).json({ ok: false, error: "Error de conexion a la base de datos" });
    }
});

// ===================== CONTROLADORES =====================

// --- LIBROS ---
const librosController = {
    async listar(req, res) {
        try {
            let sql = `
                SELECT l.*, a.nombre AS autor_nombre, c.nombre AS categoria_nombre
                FROM libros l
                JOIN autores a ON l.autor_id = a.id
                JOIN categorias c ON l.categoria_id = c.id
                WHERE 1=1
            `;
            const params = [];

            if (req.query.categoria) {
                sql += ' AND c.nombre = ?';
                params.push(req.query.categoria);
            }
            if (req.query.buscar) {
                sql += ' AND (l.titulo LIKE ? OR l.isbn LIKE ?)';
                params.push(`%${req.query.buscar}%`, `%${req.query.buscar}%`);
            }
            if (req.query.disponible === 'true') {
                sql += ' AND l.copias_disponibles > 0';
            }

            sql += ' ORDER BY l.titulo';

            const [filas] = await pool.query(sql, params);
            res.json({ ok: true, total: filas.length, libros: filas });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async obtener(req, res) {
        try {
            const [filas] = await pool.query(`
                SELECT l.*, a.nombre AS autor_nombre, a.nacionalidad, c.nombre AS categoria_nombre
                FROM libros l
                JOIN autores a ON l.autor_id = a.id
                JOIN categorias c ON l.categoria_id = c.id
                WHERE l.id = ?
            `, [req.params.id]);

            if (filas.length === 0) return res.status(404).json({ ok: false, error: "Libro no encontrado" });

            // Obtener prestamos del libro
            const [prestamos] = await pool.query(`
                SELECT p.*, u.nombre AS usuario_nombre
                FROM prestamos p
                JOIN usuarios u ON p.usuario_id = u.id
                WHERE p.libro_id = ?
                ORDER BY p.fecha_prestamo DESC
            `, [req.params.id]);

            res.json({ ok: true, libro: filas[0], historialPrestamos: prestamos });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async crear(req, res) {
        try {
            const { titulo, isbn, autor_id, categoria_id, anio_publicacion, copias_totales, descripcion } = req.body;

            if (!titulo || !isbn || !autor_id || !categoria_id) {
                return res.status(400).json({ ok: false, error: "titulo, isbn, autor_id y categoria_id son requeridos" });
            }

            const [resultado] = await pool.query(
                `INSERT INTO libros (titulo, isbn, autor_id, categoria_id, anio_publicacion, copias_totales, copias_disponibles, descripcion)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [titulo, isbn, autor_id, categoria_id, anio_publicacion, copias_totales, copias_totales, descripcion || '']
            );

            res.status(201).json({ ok: true, mensaje: "Libro registrado", id: resultado.insertId });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ ok: false, error: "El ISBN ya existe" });
            }
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async actualizar(req, res) {
        try {
            const campos = [];
            const valores = [];

            for (const [key, value] of Object.entries(req.body)) {
                if (value !== undefined && key !== 'id') {
                    campos.push(`${key} = ?`);
                    valores.push(value);
                }
            }

            if (campos.length === 0) return res.status(400).json({ ok: false, error: "No hay campos para actualizar" });

            valores.push(req.params.id);
            await pool.query(`UPDATE libros SET ${campos.join(', ')} WHERE id = ?`, valores);

            res.json({ ok: true, mensaje: "Libro actualizado" });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async eliminar(req, res) {
        try {
            await pool.query('DELETE FROM libros WHERE id = ?', [req.params.id]);
            res.json({ ok: true, mensaje: "Libro eliminado" });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    }
};

// --- PRESTAMOS ---
const prestamosController = {
    async listar(req, res) {
        try {
            const [filas] = await pool.query(`
                SELECT p.*, l.titulo AS libro_titulo, u.nombre AS usuario_nombre
                FROM prestamos p
                JOIN libros l ON p.libro_id = l.id
                JOIN usuarios u ON p.usuario_id = u.id
                ORDER BY p.fecha_prestamo DESC
            `);
            res.json({ ok: true, prestamos: filas });
        } catch (error) {
            res.status(500).json({ ok: false, error: error.message });
        }
    },

    async crear(req, res) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const { libro_id, usuario_id, dias_prestamo = 14 } = req.body;

            // Verificar disponibilidad
            const [libro] = await conn.query('SELECT copias_disponibles FROM libros WHERE id = ? FOR UPDATE', [libro_id]);
            if (libro.length === 0) throw new Error("Libro no existe");
            if (libro[0].copias_disponibles <= 0) throw new Error("No hay copias disponibles");

            // Verificar que el usuario no tenga prestamos vencidos
            const [vencidos] = await conn.query(
                'SELECT COUNT(*) AS total FROM prestamos WHERE usuario_id = ? AND fecha_devolucion IS NULL AND fecha_vencimiento < CURDATE()',
                [usuario_id]
            );
            if (vencidos[0].total > 0) throw new Error("El usuario tiene prestamos vencidos");

            // Crear prestamo
            const [prestamo] = await conn.query(
                `INSERT INTO prestamos (libro_id, usuario_id, fecha_prestamo, fecha_vencimiento)
                 VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY))`,
                [libro_id, usuario_id, dias_prestamo]
            );

            // Reducir disponibles
            await conn.query('UPDATE libros SET copias_disponibles = copias_disponibles - 1 WHERE id = ?', [libro_id]);

            await conn.commit();
            res.status(201).json({ ok: true, mensaje: "Prestamo registrado", prestamo_id: prestamo.insertId });

        } catch (error) {
            await conn.rollback();
            res.status(400).json({ ok: false, error: error.message });
        } finally {
            conn.release();
        }
    },

    async devolver(req, res) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Obtener prestamo
            const [prestamo] = await conn.query(
                'SELECT * FROM prestamos WHERE id = ? AND fecha_devolucion IS NULL',
                [req.params.id]
            );
            if (prestamo.length === 0) throw new Error("Prestamo no encontrado o ya devuelto");

            // Marcar como devuelto
            await conn.query('UPDATE prestamos SET fecha_devolucion = CURDATE() WHERE id = ?', [req.params.id]);

            // Aumentar disponibles
            await conn.query('UPDATE libros SET copias_disponibles = copias_disponibles + 1 WHERE id = ?', [prestamo[0].libro_id]);

            await conn.commit();
            res.json({ ok: true, mensaje: "Libro devuelto correctamente" });

        } catch (error) {
            await conn.rollback();
            res.status(400).json({ ok: false, error: error.message });
        } finally {
            conn.release();
        }
    }
};

// --- USUARIOS ---
const usuariosController = {
    async listar(req, res) {
        const [filas] = await pool.query('SELECT id, nombre, email, telefono, tipo, fecha_registro FROM usuarios ORDER BY nombre');
        res.json({ ok: true, usuarios: filas });
    },

    async obtener(req, res) {
        const [usuario] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
        if (usuario.length === 0) return res.status(404).json({ ok: false, error: "Usuario no encontrado" });

        const [prestamos] = await pool.query(`
            SELECT p.*, l.titulo AS libro_titulo
            FROM prestamos p
            JOIN libros l ON p.libro_id = l.id
            WHERE p.usuario_id = ?
            ORDER BY p.fecha_prestamo DESC
        `, [req.params.id]);

        res.json({ ok: true, usuario: usuario[0], prestamos });
    },

    async crear(req, res) {
        try {
            const { nombre, email, telefono, tipo = 'lector' } = req.body;
            const [resultado] = await pool.query(
                'INSERT INTO usuarios (nombre, email, telefono, tipo, fecha_registro) VALUES (?, ?, ?, ?, CURDATE())',
                [nombre, email, telefono, tipo]
            );
            res.status(201).json({ ok: true, mensaje: "Usuario registrado", id: resultado.insertId });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ ok: false, error: "El email ya esta registrado" });
            }
            res.status(500).json({ ok: false, error: error.message });
        }
    }
};

// ===================== RUTAS =====================

app.get('/api/libros', librosController.listar);
app.get('/api/libros/:id', librosController.obtener);
app.post('/api/libros', librosController.crear);
app.put('/api/libros/:id', librosController.actualizar);
app.delete('/api/libros/:id', librosController.eliminar);

app.get('/api/prestamos', prestamosController.listar);
app.post('/api/prestamos', prestamosController.crear);
app.put('/api/prestamos/:id/devolver', prestamosController.devolver);

app.get('/api/usuarios', usuariosController.listar);
app.get('/api/usuarios/:id', usuariosController.obtener);
app.post('/api/usuarios', usuariosController.crear);

// Dashboard
app.get('/api/dashboard', async (req, res) => {
    try {
        const [totales] = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM libros) AS total_libros,
                (SELECT COUNT(*) FROM usuarios) AS total_usuarios,
                (SELECT COUNT(*) FROM prestamos WHERE fecha_devolucion IS NULL) AS prestamos_activos,
                (SELECT COUNT(*) FROM prestamos WHERE fecha_devolucion IS NULL AND fecha_vencimiento < CURDATE()) AS prestamos_vencidos
        `);

        const [populares] = await pool.query(`
            SELECT l.titulo, COUNT(p.id) AS veces_prestado
            FROM libros l
            LEFT JOIN prestamos p ON p.libro_id = l.id
            GROUP BY l.id
            ORDER BY veces_prestado DESC
            LIMIT 5
        `);

        res.json({ ok: true, dashboard: totales[0], librosPopulares: populares });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
});

app.get('/', (req, res) => {
    res.json({
        api: "BibliotecaAPI",
        version: "1.0.0",
        endpoints: {
            libros: "GET|POST|PUT|DELETE /api/libros",
            prestamos: "GET|POST /api/prestamos",
            devoluciones: "PUT /api/prestamos/:id/devolver",
            usuarios: "GET|POST /api/usuarios",
            dashboard: "GET /api/dashboard"
        }
    });
});

app.listen(PORT, () => console.log(`BibliotecaAPI en http://localhost:${PORT}`));
