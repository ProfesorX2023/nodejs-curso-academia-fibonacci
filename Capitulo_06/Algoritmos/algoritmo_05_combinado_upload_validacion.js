// Algoritmo 5: API con Upload + Validacion + Errores
// Descripcion: Combinacion completa de multer + express-validator + manejo de errores

const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const app = express();

app.use(express.json());
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// ===== CONFIGURACION =====
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = req.body.categoria || 'general';
        const dir = path.join('uploads', folder);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const nombre = `${Date.now()}_${path.parse(file.originalname).name}${path.extname(file.originalname)}`;
        cb(null, nombre);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
    fileFilter: (req, file, cb) => {
        const permitidos = { 'image/jpeg': true, 'image/png': true, 'image/webp': true };
        permitidos[file.mimetype] ? cb(null, true) : cb(new Error('Formato no permitido. Use: jpg, png, webp'));
    }
});

// ===== MIDDLEWARES REUTILIZABLES =====

const validarResultados = (req, res, next) => {
    const errors = validationResult(req);
    // Si hay error de validacion Y se subio archivo, eliminarlo
    if (!errors.isEmpty()) {
        if (req.file) fs.unlinkSync(req.file.path);
        if (req.files) req.files.forEach(f => fs.unlinkSync(f.path));
        return res.status(400).json({ ok: false, errores: errors.array() });
    }
    next();
};

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ===== RUTAS =====

// Crear producto con imagen
app.post('/api/productos',
    upload.single('imagen'),
    [
        body('nombre').trim().notEmpty().withMessage('Nombre requerido').isLength({ max: 100 }),
        body('precio').isFloat({ min: 0.01 }).withMessage('Precio invalido'),
        body('stock').optional().isInt({ min: 0 }),
        body('descripcion').optional().trim().isLength({ max: 1000 }),
        body('categoria').optional().isIn(['electronica', 'ropa', 'hogar']),
        validarResultados
    ],
    asyncHandler(async (req, res) => {
        const producto = {
            id: Date.now(),
            nombre: req.body.nombre,
            precio: parseFloat(req.body.precio),
            stock: parseInt(req.body.stock) || 0,
            descripcion: req.body.descripcion || '',
            categoria: req.body.categoria || 'general',
            imagen: req.file ? `/uploads/${req.body.categoria || 'general'}/${req.file.filename}` : null,
            creadoEn: new Date().toISOString()
        };

        res.status(201).json({ ok: true, producto });
    })
);

// Crear galeria con multiples imagenes
app.post('/api/galerias',
    upload.array('imagenes', 5),
    [
        body('titulo').trim().notEmpty(),
        body('descripcion').optional().trim(),
        validarResultados
    ],
    asyncHandler(async (req, res) => {
        const imagenes = req.files.map(f => ({
            nombre: f.filename,
            url: `/uploads/general/${f.filename}`,
            tamano: f.size
        }));

        res.status(201).json({
            ok: true,
            galeria: {
                titulo: req.body.titulo,
                descripcion: req.body.descripcion,
                totalImagenes: imagenes.length,
                imagenes
            }
        });
    })
);

// Perfil de usuario con avatar
app.post('/api/perfil',
    upload.single('avatar'),
    [
        body('nombre').trim().notEmpty().isLength({ min: 2, max: 50 }),
        body('bio').optional().trim().isLength({ max: 500 }),
        validarResultados
    ],
    (req, res) => {
        res.json({
            ok: true,
            perfil: {
                nombre: req.body.nombre,
                bio: req.body.bio,
                avatar: req.file ? `/uploads/general/${req.file.filename}` : null
            }
        });
    }
);

// Servir uploads
app.use('/uploads', express.static('uploads'));

// ===== MANEJO DE ERRORES =====

app.use((err, req, res, next) => {
    // Limpiar archivos en caso de error
    if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch(e) {}
    }
    if (req.files) {
        req.files.forEach(f => { try { fs.unlinkSync(f.path); } catch(e) {} });
    }

    if (err instanceof multer.MulterError) {
        return res.status(400).json({ ok: false, error: err.code === 'LIMIT_FILE_SIZE' ? 'Archivo muy grande (max 2MB)' : err.message });
    }

    res.status(err.status || 500).json({ ok: false, error: err.message || "Error interno" });
});

app.listen(3000, () => console.log("API completa en http://localhost:3000"));
