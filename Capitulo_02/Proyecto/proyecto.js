// Proyecto Capitulo 2: API REST de Gestion Academica
// Nombre: AcademiaAPI
// Descripcion: API completa para gestionar alumnos, cursos y profesores

const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// ===================== BASE DE DATOS EN MEMORIA =====================
const db = {
    cursos: [
        { id: 1, nombre: "Node.js + Express", profesorId: 1, duracion: "12 semanas", nivel: "intermedio" },
        { id: 2, nombre: "React desde Cero", profesorId: 2, duracion: "8 semanas", nivel: "intermedio" },
        { id: 3, nombre: "JavaScript Basico", profesorId: 1, duracion: "4 semanas", nivel: "principiante" }
    ],
    profesores: [
        { id: 1, nombre: "Carlos Mendez", especialidad: "Backend", email: "cm@academia.com" },
        { id: 2, nombre: "Ana Lopez", especialidad: "Frontend", email: "al@academia.com" }
    ],
    alumnos: [
        { id: 1, nombre: "Pedro Gomez", email: "pedro@email.com", cursoId: 1, nota: 85 },
        { id: 2, nombre: "Maria Ruiz", email: "maria@email.com", cursoId: 2, nota: 92 },
        { id: 3, nombre: "Luis Torres", email: "luis@email.com", cursoId: 1, nota: 78 }
    ]
};

// ===================== MIDDLEWARES =====================

// Logger de peticiones
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
    next();
});

// Validador de JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: "JSON invalido en el body" });
    }
    next();
});

// ===================== RUTAS: CURSOS =====================

app.get('/api/cursos', (req, res) => {
    const { nivel } = req.query;
    let cursos = db.cursos;
    if (nivel) cursos = cursos.filter(c => c.nivel === nivel);

    // Incluir datos del profesor
    const resultado = cursos.map(c => ({
        ...c,
        profesor: db.profesores.find(p => p.id === c.profesorId)?.nombre
    }));

    res.json({ total: resultado.length, cursos: resultado });
});

app.get('/api/cursos/:id', (req, res) => {
    const curso = db.cursos.find(c => c.id === parseInt(req.params.id));
    if (!curso) return res.status(404).json({ error: "Curso no encontrado" });

    const alumnos = db.alumnos.filter(a => a.cursoId === curso.id);
    res.json({ ...curso, profesor: db.profesores.find(p => p.id === curso.profesorId), alumnosInscritos: alumnos.length, alumnos });
});

app.post('/api/cursos', (req, res) => {
    const { nombre, profesorId, duracion, nivel } = req.body;
    if (!nombre || !profesorId) return res.status(400).json({ error: "nombre y profesorId son requeridos" });

    const nuevo = { id: db.cursos.length + 1, nombre, profesorId, duracion, nivel: nivel || "principiante" };
    db.cursos.push(nuevo);
    res.status(201).json({ mensaje: "Curso creado", curso: nuevo });
});

app.put('/api/cursos/:id', (req, res) => {
    const curso = db.cursos.find(c => c.id === parseInt(req.params.id));
    if (!curso) return res.status(404).json({ error: "Curso no encontrado" });

    Object.assign(curso, req.body);
    res.json({ mensaje: "Curso actualizado", curso });
});

app.delete('/api/cursos/:id', (req, res) => {
    const idx = db.cursos.findIndex(c => c.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ error: "Curso no encontrado" });

    const eliminado = db.cursos.splice(idx, 1);
    res.json({ mensaje: "Curso eliminado", curso: eliminado[0] });
});

// ===================== RUTAS: ALUMNOS =====================

app.get('/api/alumnos', (req, res) => {
    const { cursoId, minNota } = req.query;
    let alumnos = db.alumnos.map(a => ({
        ...a,
        curso: db.cursos.find(c => c.id === a.cursoId)?.nombre
    }));

    if (cursoId) alumnos = alumnos.filter(a => a.cursoId === parseInt(cursoId));
    if (minNota) alumnos = alumnos.filter(a => a.nota >= parseFloat(minNota));

    res.json({ total: alumnos.length, alumnos });
});

app.get('/api/alumnos/:id', (req, res) => {
    const alumno = db.alumnos.find(a => a.id === parseInt(req.params.id));
    if (!alumno) return res.status(404).json({ error: "Alumno no encontrado" });

    res.json({
        ...alumno,
        curso: db.cursos.find(c => c.id === alumno.cursoId)
    });
});

app.post('/api/alumnos', (req, res) => {
    const { nombre, email, cursoId, nota } = req.body;
    if (!nombre || !email) return res.status(400).json({ error: "nombre y email son requeridos" });

    const nuevo = { id: db.alumnos.length + 1, nombre, email, cursoId: cursoId || null, nota: nota || 0 };
    db.alumnos.push(nuevo);
    res.status(201).json({ mensaje: "Alumno inscrito", alumno: nuevo });
});

app.put('/api/alumnos/:id/calificar', (req, res) => {
    const alumno = db.alumnos.find(a => a.id === parseInt(req.params.id));
    if (!alumno) return res.status(404).json({ error: "Alumno no encontrado" });

    const { nota } = req.body;
    alumno.nota = nota;
    res.json({ mensaje: "Alumno calificado", alumno });
});

app.delete('/api/alumnos/:id', (req, res) => {
    const idx = db.alumnos.findIndex(a => a.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ error: "Alumno no encontrado" });

    const eliminado = db.alumnos.splice(idx, 1);
    res.json({ mensaje: "Alumno eliminado", alumno: eliminado[0] });
});

// ===================== RUTAS: PROFESORES =====================

app.get('/api/profesores', (req, res) => {
    const profesores = db.profesores.map(p => ({
        ...p,
        cursos: db.cursos.filter(c => c.profesorId === p.id).map(c => c.nombre)
    }));
    res.json({ total: profesores.length, profesores });
});

// ===================== REPORTES =====================

app.get('/api/reportes/dashboard', (req, res) => {
    const totalAlumnos = db.alumnos.length;
    const promedioNotas = db.alumnos.reduce((sum, a) => sum + a.nota, 0) / totalAlumnos;

    res.json({
        resumen: {
            totalCursos: db.cursos.length,
            totalProfesores: db.profesores.length,
            totalAlumnos,
            promedioGeneral: promedioNotas.toFixed(2)
        },
        cursosPopulares: db.cursos.map(c => ({
            curso: c.nombre,
            inscritos: db.alumnos.filter(a => a.cursoId === c.id).length
        })).sort((a, b) => b.inscritos - a.inscritos),
        mejoresAlumnos: [...db.alumnos].sort((a, b) => b.nota - a.nota).slice(0, 3)
    });
});

// ===================== RUTA RAIZ =====================

app.get('/', (req, res) => {
    res.json({
        api: "AcademiaAPI v1.0",
        descripcion: "API de gestion academica - Academia Fibonacci",
        endpoints: {
            cursos: {
                listar: "GET /api/cursos",
                obtener: "GET /api/cursos/:id",
                crear: "POST /api/cursos",
                actualizar: "PUT /api/cursos/:id",
                eliminar: "DELETE /api/cursos/:id"
            },
            alumnos: {
                listar: "GET /api/alumnos",
                obtener: "GET /api/alumnos/:id",
                crear: "POST /api/alumnos",
                calificar: "PUT /api/alumnos/:id/calificar",
                eliminar: "DELETE /api/alumnos/:id"
            },
            profesores: "GET /api/profesores",
            reportes: "GET /api/reportes/dashboard"
        }
    });
});

// ===================== INICIAR SERVIDOR =====================
app.listen(PORT, () => {
    console.log(`AcademiaAPI corriendo en http://localhost:${PORT}`);
    console.log("Endpoints disponibles:");
    console.log(`  - GET  http://localhost:${PORT}/api/cursos`);
    console.log(`  - GET  http://localhost:${PORT}/api/alumnos`);
    console.log(`  - GET  http://localhost:${PORT}/api/profesores`);
    console.log(`  - GET  http://localhost:${PORT}/api/reportes/dashboard`);
});

module.exports = app;  // Para testing
