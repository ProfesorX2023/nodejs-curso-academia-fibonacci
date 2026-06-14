// Algoritmo 1: Servidor Express Basico
// Descripcion: Crea un servidor web con Express que responde en la ruta raiz

const express = require('express');
const app = express();
const PORT = 3000;

// Ruta principal
app.get('/', (req, res) => {
    res.send(`
        <h1>Servidor Express - Capitulo 2</h1>
        <p>Academia Fibonacci - Curso Node.js</p>
        <ul>
            <li><a href="/">Inicio</a></li>
            <li><a href="/info">Informacion</a></li>
            <li><a href="/hora">Hora actual</a></li>
        </ul>
    `);
});

app.get('/info', (req, res) => {
    res.json({
        curso: "Node.js + Express",
        sesion: 2,
        academi: "Fibonacci",
        tecnologias: ["Node.js", "Express", "JavaScript"]
    });
});

app.get('/hora', (req, res) => {
    res.json({
        hora: new Date().toLocaleTimeString(),
        fecha: new Date().toLocaleDateString(),
        zona: Intl.DateTimeFormat().resolvedOptions().timeZone
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
