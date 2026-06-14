// Algoritmo 2: CRUD Completo con MySQL
// Descripcion: Operaciones CRUD sobre una tabla de estudiantes

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost', user: 'root', password: '', database: 'academia_db', port: 3306, connectionLimit: 5
});

// ===== OPERACIONES CRUD =====

// CREATE - Insertar
async function crearEstudiante(nombre, email, edad, curso) {
    const [resultado] = await pool.query(
        'INSERT INTO estudiantes (nombre, email, edad, curso, fecha_registro) VALUES (?, ?, ?, ?, NOW())',
        [nombre, email, edad, curso]
    );
    return { id: resultado.insertId, nombre, email, edad, curso };
}

// READ - Listar todos
async function listarEstudiantes() {
    const [filas] = await pool.query('SELECT * FROM estudiantes ORDER BY id DESC');
    return filas;
}

// READ - Obtener uno
async function obtenerEstudiante(id) {
    const [filas] = await pool.query('SELECT * FROM estudiantes WHERE id = ?', [id]);
    return filas[0] || null;
}

// UPDATE - Actualizar
async function actualizarEstudiante(id, datos) {
    const campos = Object.keys(datos).map(c => `${c} = ?`).join(', ');
    const valores = Object.values(datos);

    await pool.query(`UPDATE estudiantes SET ${campos} WHERE id = ?`, [...valores, id]);
    return obtenerEstudiante(id);
}

// DELETE - Eliminar
async function eliminarEstudiante(id) {
    await pool.query('DELETE FROM estudiantes WHERE id = ?', [id]);
    return { eliminado: true, id };
}

// ===== EJECUCION =====
(async () => {
    try {
        console.log("=== CRUD con MySQL ===");

        // Crear
        console.log("\n1. Creando estudiante...");
        const nuevo = await crearEstudiante("Carlos Mendez", "carlos@email.com", 22, "Node.js");
        console.log("Creado:", nuevo);

        // Listar
        console.log("\n2. Lista de estudiantes:");
        const todos = await listarEstudiantes();
        todos.forEach(e => console.log(`   ${e.id}: ${e.nombre} (${e.curso})`));

        // Obtener uno
        console.log("\n3. Obteniendo estudiante con ID 1:");
        const uno = await obtenerEstudiante(1);
        console.log(uno ? `   Encontrado: ${uno.nombre}` : "   No encontrado");

        // Actualizar
        console.log("\n4. Actualizando estudiante...");
        const actualizado = await actualizarEstudiante(nuevo.id, { edad: 23, curso: "Express Avanzado" });
        console.log("Actualizado:", actualizado);

        // Eliminar (descomentar para probar)
        // console.log("\n5. Eliminando estudiante...");
        // const eliminado = await eliminarEstudiante(nuevo.id);
        // console.log("Eliminado:", eliminado);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await pool.end();
    }
})();
