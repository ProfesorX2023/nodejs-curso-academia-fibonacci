// Algoritmo 1: Pool de Conexiones a MySQL
// Descripcion: Configura un pool de conexiones y prueba la conexion

const mysql = require('mysql2/promise');

// Configuracion del pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'academia_fibonacci',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,      // Maximo 10 conexiones simultaneas
    queueLimit: 0,            // Cola ilimitada
    acquireTimeout: 60000,    // 60 segundos para adquirir conexion
    timeout: 60000
});

// Probar conexion
async function probarConexion() {
    try {
        const [resultado] = await pool.query('SELECT 1 + 1 AS solucion, NOW() AS fecha_actual');
        console.log("=== Conexion exitosa ===");
        console.log("1 + 1 =", resultado[0].solucion);
        console.log("Fecha del servidor MySQL:", resultado[0].fecha_actual);

        // Informacion del pool
        console.log("\n=== Estado del Pool ===");
        console.log("Conexiones totales:", pool._connectionQueue?.length || "pool activo");

    } catch (error) {
        console.error("Error de conexion:", error.message);
    }
}

// Verificar si existe una base de datos
async function verificarBD() {
    try {
        const [bases] = await pool.query('SHOW DATABASES');
        console.log("\n=== Bases de datos disponibles ===");
        bases.forEach(b => console.log("  -", b.Database));
    } catch (error) {
        console.error("Error:", error.message);
    }
}

// Ejecutar
(async () => {
    await probarConexion();
    await verificarBD();
    await pool.end();
    console.log("\nPool cerrado correctamente.");
})();
