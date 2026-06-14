// Algoritmo 2: Rutas y Metodos HTTP
// Descripcion: Implementa GET, POST, PUT, DELETE para un recurso de "cursos"

const express = require('express');
const app = express();
app.use(express.json());

// Base de datos en memoria
let cursos = [
    { id: 1, nombre: "Node.js Basico", duracion: "4 semanas", nivel: "principiante" },
    { id: 2, nombre: "Express Avanzado", duracion: "3 semanas", nivel: "intermedio" },
    { id: 3, nombre: "React Fullstack", duracion: "5 semanas", nivel: "avanzado" }
];
let siguienteId = 4;

// GET - Listar todos
app.get('/cursos', (req, res) => {
    res.json({ total: cursos.length, cursos });
});

// GET - Obtener uno por ID
app.get('/cursos/:id', (req, res) => {
    const curso = cursos.find(c => c.id === parseInt(req.params.id));
    curso ? res.json(curso) : res.status(404).json({ error: "Curso no encontrado" });
});

// POST - Crear
app.post('/cursos', (req, res) => {
    const { nombre, duracion, nivel } = req.body;
    if (!nombre) return res.status(400).json({ error: "El nombre es obligatorio" });

    const nuevo = { id: siguienteId++, nombre, duracion, nivel };
    cursos.push(nuevo);
    res.status(201).json({ mensaje: "Curso creado", curso: nuevo });
});

// PUT - Actualizar
app.put('/cursos/:id', (req, res) => {
    const curso = cursos.find(c => c.id === parseInt(req.params.id));
    if (!curso) return res.status(404).json({ error: "Curso no encontrado" });

    Object.assign(curso, req.body);
    res.json({ mensaje: "Curso actualizado", curso });
});

// DELETE - Eliminar
app.delete('/cursos/:id', (req, res) => {
    const idx = cursos.findIndex(c => c.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ error: "Curso no encontrado" });

    const eliminado = cursos.splice(idx, 1);
    res.json({ mensaje: "Curso eliminado", curso: eliminado[0] });
});

app.listen(3000, () => console.log("API de Cursos en http://localhost:3000/cursos"));
