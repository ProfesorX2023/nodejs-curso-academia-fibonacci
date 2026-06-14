// Proyecto Capitulo 6: MediaHub API
// Nombre: MediaHub
// Descripcion: Plataforma de gestion de contenido multimedia con upload, validacion y categorias
// Requiere: npm install express multer express-validator mysql2 dotenv

const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
app.use(express.json());

// ===================== CONFIGURACION =====================

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mediahub',
    connectionLimit: 10
});

// Crear carpetas necesarias
['uploads/imagenes', 'uploads/videos', 'uploads/documentos', 'uploads/audios'].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ===================== MULTER CONFIG =====================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const tipo = req.body.tipo || 'imagenes';
        const dir = path.join('uploads', tipo);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const prefix = req.body.tipo || 'file';
        const nombre = `${prefix}_${Date.now()}_${Math.round(Math.random() * 1000)}${path.extname(file.originalname)}`;
        cb(null, nombre);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB max
    },
    fileFilter: (req, file, cb) => {
        const categorias = {
            'imagenes': /jpeg|jpg|png|gif|webp|svg/,
            'videos': /mp4|webm|ogg/,
            'documentos': /pdf|doc|docx|txt/,
            'audios': /mp3|wav|ogg|m4a/
        };

        const tipo = req.body.tipo || 'imagenes';
        const permitido = categorias[tipo];

        if (!permitido) return cb(new Error('Tipo de archivo no soportado'));

        const ext = path.extname(file.originalname).toLowerCase().slice(1);
        if (permitido.test(ext) || permitido.test(file.mimetype.split('/')[1])) {
            cb(null, true);
        } else {
            cb(new Error(`Formato invalido para ${tipo}. Permitidos: ${permitido}`));
        }
    }
});

// ===================== MIDDLEWARES =====================

const validar = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ ok: false, errores: errors.array() });
    }
    next();
};

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ===================== CONTROLADORES =====================

const archivosController = {
    async listar(req, res) {
        const { tipo, categoria, buscar } = req.query;
        let sql = 'SELECT * FROM archivos WHERE 1=1';
        const params = [];

        if (tipo) { sql += ' AND tipo = ?'; params.push(tipo); }
        if (categoria) { sql += ' AND categoria = ?'; params.push(categoria); }
        if (buscar) { sql += ' AND (titulo LIKE ? OR descripcion LIKE ?)'; params.push(`%${buscar}%`, `%${buscar}%}`); }

        sql += ' ORDER BY fecha_subida DESC';

        const [archivos] = await pool.query(sql, params);
        res.json({ ok: true, total: archivos.length, archivos });
    },

    async obtener(req, res) {
        const [archivos] = await pool.query('SELECT * FROM archivos WHERE id = ?', [req.params.id]);
        if (archivos.length === 0) return res.status(404).json({ ok: false, error: "Archivo no encontrado" });
        res.json({ ok: true, archivo: archivos[0] });
    },

    async crear(req, res) {
        const { titulo, descripcion, categoria, tipo } = req.body;

        const archivo = {
            titulo,
            descripcion: descripcion || '',
            tipo: tipo || 'imagenes',
            categoria: categoria || 'general',
            nombre_original: req.file.originalname,
            nombre_guardado: req.file.filename,
            ruta: req.file.path,
            tamano: req.file.size,
            mime_type: req.file.mimetype,
            fecha_subida: new Date(),
            descargas: 0
        };

        const [resultado] = await pool.query(
            `INSERT INTO archivos (titulo, descripcion, tipo, categoria, nombre_original, nombre_guardado, ruta, tamano, mime_type, fecha_subida, descargas)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [archivo.titulo, archivo.descripcion, archivo.tipo, archivo.categoria, archivo.nombre_original,
             archivo.nombre_guardado, archivo.ruta, archivo.tamano, archivo.mime_type, archivo.fecha_subida, archivo.descargas]
        );

        res.status(201).json({
            ok: true,
            mensaje: "Archivo subido exitosamente",
            archivo: { id: resultado.insertId, ...archivo }
        });
    },

    async eliminar(req, res) {
        const [archivos] = await pool.query('SELECT ruta FROM archivos WHERE id = ?', [req.params.id]);
        if (archivos.length === 0) return res.status(404).json({ ok: false, error: "Archivo no encontrado" });

        // Eliminar archivo fisico
        if (fs.existsSync(archivos[0].ruta)) fs.unlinkSync(archivos[0].ruta);

        await pool.query('DELETE FROM archivos WHERE id = ?', [req.params.id]);
        res.json({ ok: true, mensaje: "Archivo eliminado" });
    }
};

// ===================== RUTAS =====================

app.get('/api/archivos', asyncHandler(archivosController.listar));
app.get('/api/archivos/:id', asyncHandler(archivosController.obtener));
app.post('/api/archivos',
    upload.single('archivo'),
    [
        body('titulo').trim().notEmpty().withMessage('Titulo requerido').isLength({ max: 200 }),
        body('descripcion').optional().trim().isLength({ max: 1000 }),
        body('tipo').optional().isIn(['imagenes', 'videos', 'documentos', 'audios']),
        body('categoria').optional().trim(),
        validar
    ],
    asyncHandler(archivosController.crear)
);
app.delete('/api/archivos/:id', asyncHandler(archivosController.eliminar));

// Descargar archivo
app.get('/api/archivos/:id/descargar', asyncHandler(async (req, res) => {
    const [archivos] = await pool.query('SELECT * FROM archivos WHERE id = ?', [req.params.id]);
    if (archivos.length === 0) return res.status(404).json({ ok: false, error: "Archivo no encontrado" });

    // Incrementar contador
    await pool.query('UPDATE archivos SET descargas = descargas + 1 WHERE id = ?', [req.params.id]);

    res.download(archivos[0].ruta, archivos[0].nombre_original);
}));

// Estadisticas
app.get('/api/estadisticas', asyncHandler(async (req, res) => {
    const [stats] = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM archivos) AS total_archivos,
            (SELECT SUM(tamano) FROM archivos) AS tamano_total,
            (SELECT COUNT(*) FROM archivos WHERE tipo = 'imagenes') AS total_imagenes,
            (SELECT COUNT(*) FROM archivos WHERE tipo = 'videos') AS total_videos,
            (SELECT COUNT(*) FROM archivos WHERE tipo = 'documentos') AS total_documentos,
            (SELECT COUNT(*) FROM archivos WHERE tipo = 'audios') AS total_audios
    `);

    const [categorias] = await pool.query('SELECT categoria, COUNT(*) AS total FROM archivos GROUP BY categoria');
    const [populares] = await pool.query('SELECT titulo, descargas FROM archivos ORDER BY descargas DESC LIMIT 5');

    res.json({ ok: true, estadisticas: stats[0], porCategoria: categorias, masDescargados: populares });
}));

// Servir archivos estaticos
app.use('/uploads', express.static('uploads'));

// Ruta raiz
app.get('/', (req, res) => {
    res.json({
        api: "MediaHub",
        version: "1.0.0",
        descripcion: "Plataforma de gestion de contenido multimedia",
        tiposSoportados: {
            imagenes: ['jpg', 'png', 'gif', 'webp', 'svg'],
            videos: ['mp4', 'webm', 'ogg'],
            documentos: ['pdf', 'doc', 'docx', 'txt'],
            audios: ['mp3', 'wav', 'ogg', 'm4a']
        },
        tamanoMaximo: "10MB"
    });
});

// Manejo de errores
app.use((err, req, res, next) => {
    if (req.file) { try { fs.unlinkSync(req.file.path); } catch(e) {} }

    if (err instanceof multer.MulterError) {
        return res.status(400).json({ ok: false, error: err.code === 'LIMIT_FILE_SIZE' ? 'Archivo excede 10MB' : err.message });
    }
    res.status(err.status || 500).json({ ok: false, error: err.message });
});

app.listen(3000, () => console.log("MediaHub en http://localhost:3000"));
