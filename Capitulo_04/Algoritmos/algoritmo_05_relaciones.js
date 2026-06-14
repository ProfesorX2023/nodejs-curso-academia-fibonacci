// Algoritmo 5: Consultas con Relaciones (JOIN)
// Descripcion: Realiza JOINs para obtener datos relacionados entre tablas

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost', user: 'root', password: '', database: 'academia_db', connectionLimit: 5
});

// Consultas con JOIN
async function consultasRelacionales() {
    // 1. INNER JOIN: Estudiantes con sus cursos
    console.log("=== 1. Estudiantes y sus Cursos (INNER JOIN) ===");
    const [estudiantesCursos] = await pool.query(`
        SELECT e.nombre AS estudiante, e.email, c.nombre AS curso, c.duracion, p.nombre AS profesor
        FROM estudiantes e
        INNER JOIN cursos c ON e.curso_id = c.id
        INNER JOIN profesores p ON c.profesor_id = p.id
        ORDER BY e.nombre
    `);
    estudiantesCursos.forEach(r => {
        console.log(`  ${r.estudiante} | ${r.curso} (${r.duracion}) | Prof: ${r.profesor}`);
    });

    // 2. LEFT JOIN: Todos los profesores con o sin cursos
    console.log("\n=== 2. Profesores y sus Cursos (LEFT JOIN) ===");
    const [profesoresCursos] = await pool.query(`
        SELECT p.nombre AS profesor, p.especialidad, c.nombre AS curso
        FROM profesores p
        LEFT JOIN cursos c ON c.profesor_id = p.id
        ORDER BY p.nombre
    `);
    profesoresCursos.forEach(r => {
        console.log(`  ${r.profesor} (${r.especialidad}) | Curso: ${r.curso || 'Sin curso asignado'}`);
    });

    // 3. Contar estudiantes por curso
    console.log("\n=== 3. Estudiantes por Curso (COUNT + GROUP BY) ===");
    const [conteo] = await pool.query(`
        SELECT c.nombre AS curso, COUNT(e.id) AS total_estudiantes, AVG(e.edad) AS edad_promedio
        FROM cursos c
        LEFT JOIN estudiantes e ON e.curso_id = c.id
        GROUP BY c.id
        ORDER BY total_estudiantes DESC
    `);
    conteo.forEach(r => {
        console.log(`  ${r.curso}: ${r.total_estudiantes} estudiantes (edad promedio: ${parseFloat(r.edad_promedio).toFixed(1)})`);
    });

    // 4. Subquery: Estudiantes del curso mas popular
    console.log("\n=== 4. Curso mas Popular (Subquery) ===");
    const [popular] = await pool.query(`
        SELECT nombre, duracion,
               (SELECT COUNT(*) FROM estudiantes WHERE curso_id = c.id) AS inscritos
        FROM cursos c
        ORDER BY inscritos DESC
        LIMIT 1
    `);
    if (popular.length > 0) {
        console.log(`  Curso: ${popular[0].nombre} | Duracion: ${popular[0].duracion} | Inscritos: ${popular[0].inscritos}`);
    }

    // 5. UNION: Todos los registros (estudiantes y profesores)
    console.log("\n=== 5. Todos los Participantes (UNION) ===");
    const [participantes] = await pool.query(`
        SELECT nombre, 'Estudiante' AS rol, email FROM estudiantes
        UNION ALL
        SELECT nombre, 'Profesor' AS rol, email FROM profesores
        ORDER BY rol, nombre
    `);
    participantes.forEach(p => {
        console.log(`  [${p.rol}] ${p.nombre} (${p.email})`);
    });
}

// ===== EJECUCION =====
(async () => {
    console.log("=== Consultas con Relaciones (JOIN) ===");
    await consultasRelacionales();
    await pool.end();
})();
