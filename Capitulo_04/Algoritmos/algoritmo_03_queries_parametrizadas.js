// Algoritmo 3: Queries Parametrizadas (Prevencion SQL Injection)
// Descripcion: Muestra la diferencia entre queries inseguras vs seguras

const mysql = require('mysql2/promise');
const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'test_db', connectionLimit: 3 });

// ===== EJEMPLOS =====

// INSEGURO: Concatenacion directa (VULNERABLE A SQL INJECTION)
function buscarInseguro(tabla, nombre) {
    // NO HACER ESTO - Un atacante podria enviar: nombre = "'; DROP TABLE usuarios; --"
    return `SELECT * FROM ${tabla} WHERE nombre = '${nombre}'`;
}

// SEGURO: Query parametrizada con placeholders (?)
async function buscarSeguro(nombre) {
    const [filas] = await pool.query(
        'SELECT * FROM usuarios WHERE nombre = ?',
        [nombre]
    );
    return filas;
}

// SEGURO: Con multiple valores
async function buscarPorRango(edadMin, edadMax, ciudad) {
    const [filas] = await pool.query(
        'SELECT * FROM usuarios WHERE edad BETWEEN ? AND ? AND ciudad = ? ORDER BY edad',
        [edadMin, edadMax, ciudad]
    );
    return filas;
}

// SEGURO: Insert con multiples columnas
async function crearUsuario(nombre, email, password, rol) {
    const [resultado] = await pool.query(
        'INSERT INTO usuarios (nombre, email, password, rol, creado_en) VALUES (?, ?, ?, ?, NOW())',
        [nombre, email, password, rol]
    );
    return resultado.insertId;
}

// SEGURO: IN clause
async function buscarPorIds(ids) {
    // ids debe ser un array, mysql2 maneja los placeholders correctamente
    const placeholders = ids.map(() => '?').join(',');
    const [filas] = await pool.query(
        `SELECT * FROM productos WHERE id IN (${placeholders})`,
        ids
    );
    return filas;
}

// SEGURO: LIKE con parametros
async function buscarPorNombre(parcial) {
    const [filas] = await pool.query(
        'SELECT * FROM productos WHERE nombre LIKE ?',
        [`%${parcial}%`]
    );
    return filas;
}

// ===== DEMOSTRACION =====
(async () => {
    console.log("=== Queries Parametrizadas ===");

    console.log("\n1. Query INSEGURO (concatenacion):");
    console.log("   SQL generado:", buscarInseguro("usuarios", "Juan"));
    console.log("   INSEGURO: Un atacante podria inyectar SQL!");

    console.log("\n2. Ejemplo de ataque SQL Injection:");
    const ataque = "'; DROP TABLE usuarios; --";
    console.log("   Input malicioso:", ataque);
    console.log("   Query resultante:", buscarInseguro("usuarios", ataque));
    console.log("   ESTO DESTRUIRIA LA BASE DE DATOS!");

    console.log("\n3. Query SEGURO (parametrizada):");
    console.log("   SQL: SELECT * FROM usuarios WHERE nombre = ?");
    console.log("   El valor se escapa automaticamente, el ataque no funciona.");

    console.log("\n4. Mejores practicas:");
    console.log("   - Siempre usa ? como placeholder");
    console.log("   - NUNCA concatenes valores directamente");
    console.log("   - Los valores se pasan en un array como segundo parametro");
    console.log("   - mysql2 escapa automaticamente los caracteres especiales");

    await pool.end();
})();
