// Algoritmo 1: Subida de Archivos con Multer
// Descripcion: Configura multer para recibir y almacenar archivos

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();

// Crear carpeta uploads si no existe
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Configuracion de almacenamiento
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Nombre unico: timestamp + extension original
        const unico = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, unico + path.extname(file.originalname));
    }
});

// Filtro de archivos (solo imagenes)
const fileFilter = (req, file, cb) => {
    const tiposPermitidos = /jpeg|jpg|png|gif|webp/;
    const extname = tiposPermitidos.test(path.extname(file.originalname).toLowerCase());
    const mimetype = tiposPermitidos.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    }
    cb(new Error('Solo se permiten imagenes (jpeg, jpg, png, gif, webp)'));
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Maximo 5MB
    fileFilter
});

// ===== RUTAS =====

// Subir un solo archivo
app.post('/api/upload/single', upload.single('imagen'), (req, res) => {
    if (!req.file) return res.status(400).json({ ok: false, error: "No se recibio archivo" });

    res.json({
        ok: true,
        mensaje: "Archivo subido exitosamente",
        archivo: {
            nombreOriginal: req.file.originalname,
            nombreGuardado: req.file.filename,
            tamano: `${(req.file.size / 1024).toFixed(2)} KB`,
            ruta: req.file.path,
            url: `/uploads/${req.file.filename}`
        }
    });
});

// Subir multiples archivos
app.post('/api/upload/multiple', upload.array('imagenes', 10), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ ok: false, error: "No se recibieron archivos" });
    }

    const archivos = req.files.map(f => ({
        nombre: f.filename,
        tamano: `${(f.size / 1024).toFixed(2)} KB`,
        url: `/uploads/${f.filename}`
    }));

    res.json({ ok: true, total: archivos.length, archivos });
});

// Subir con campos adicionales (mixto)
const uploadFields = upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'galeria', maxCount: 5 }
]);

app.post('/api/upload/mixto', uploadFields, (req, res) => {
    res.json({
        ok: true,
        campos: req.body,      // Datos del formulario
        avatar: req.files['avatar']?.map(f => f.filename),
        galeria: req.files['galeria']?.map(f => f.filename)
    });
});

// Servir archivos estaticos
app.use('/uploads', express.static('uploads'));

// Manejo de errores de multer
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ ok: false, error: "Archivo demasiado grande (max 5MB)" });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ ok: false, error: "Demasiados archivos" });
        }
    }
    if (err) {
        return res.status(400).json({ ok: false, error: err.message });
    }
    next();
});

app.listen(3000, () => console.log("Upload API en http://localhost:3000"));
