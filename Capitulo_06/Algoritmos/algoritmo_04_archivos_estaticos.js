// Algoritmo 4: Servir Archivos Estaticos
// Descripcion: Configura Express para servir contenido estatico

const express = require('express');
const path = require('path');
const app = express();

// ===== CONFIGURACION DE ESTATICOS =====

// 1. Carpeta public (archivos accesibles directamente)
app.use(express.static('public'));

// 2. Carpeta uploads con ruta virtual
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 3. Archivos con opciones
app.use('/assets', express.static('assets', {
    maxAge: '1d',           // Cache por 1 dia
    etag: true,             // Generar ETag
    index: false,           // No mostrar index.html automaticamente
    dotfiles: 'ignore'      // Ignorar archivos que empiezan con .
}));

// 4. Documentos con cache corto
app.use('/docs', express.static('documents', {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.pdf')) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline');
        }
    }
}));

// ===== RUTAS DINAMICAS =====

// Ruta raiz - sirve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API para listar archivos estaticos
app.get('/api/archivos/:carpeta', (req, res) => {
    const fs = require('fs');
    const carpeta = path.join(__dirname, req.params.carpeta);

    // Seguridad: prevenir directory traversal
    if (!carpeta.startsWith(path.join(__dirname))) {
        return res.status(403).json({ ok: false, error: "Acceso denegado" });
    }

    try {
        const archivos = fs.readdirSync(carpeta).map(f => ({
            nombre: f,
            tamano: fs.statSync(path.join(carpeta, f)).size,
            url: `/${req.params.carpeta}/${f}`
        }));
        res.json({ ok: true, archivos });
    } catch (error) {
        res.status(404).json({ ok: false, error: "Carpeta no encontrada" });
    }
});

// Descargar archivo
app.get('/api/descargar/:carpeta/:archivo', (req, res) => {
    const ruta = path.join(__dirname, req.params.carpeta, req.params.archivo);

    // Verificar que existe
    if (!require('fs').existsSync(ruta)) {
        return res.status(404).json({ ok: false, error: "Archivo no encontrado" });
    }

    res.download(ruta, req.params.archivo, (err) => {
        if (err) {
            res.status(500).json({ ok: false, error: "Error al descargar" });
        }
    });
});

// Forzar descarga en lugar de mostrar
app.get('/download/:archivo', (req, res) => {
    const file = path.join(__dirname, 'uploads', req.params.archivo);
    res.setHeader('Content-Disposition', 'attachment');
    res.sendFile(file);
});

app.listen(3000, () => console.log("Static server en http://localhost:3000"));
