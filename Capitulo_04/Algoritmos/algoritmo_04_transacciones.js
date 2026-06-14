// Algoritmo 4: Transacciones en MySQL
// Descripcion: Realiza operaciones atomicas que se confirman o revierten juntas

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost', user: 'root', password: '', database: 'banco_db', connectionLimit: 5
});

// Transferencia bancaria como transaccion
async function transferir(desdeCuenta, haciaCuenta, monto) {
    const conn = await pool.getConnection();

    try {
        // Iniciar transaccion
        await conn.beginTransaction();
        console.log(`[TRANSFERENCIA] Iniciando: $${monto} de cuenta ${desdeCuenta} -> ${haciaCuenta}`);

        // 1. Verificar fondos suficientes (con bloqueo de fila)
        const [cuentaOrigen] = await conn.query(
            'SELECT saldo FROM cuentas WHERE numero = ? FOR UPDATE',
            [desdeCuenta]
        );

        if (cuentaOrigen.length === 0) throw new Error("Cuenta origen no existe");
        if (cuentaOrigen[0].saldo < monto) throw new Error("Saldo insuficiente");

        console.log(`  Saldo origen: $${cuentaOrigen[0].saldo}`);

        // 2. Descontar de origen
        await conn.query(
            'UPDATE cuentas SET saldo = saldo - ? WHERE numero = ?',
            [monto, desdeCuenta]
        );
        console.log(`  Descontado $${monto} de cuenta ${desdeCuenta}`);

        // 3. Acreditar a destino
        await conn.query(
            'UPDATE cuentas SET saldo = saldo + ? WHERE numero = ?',
            [monto, haciaCuenta]
        );
        console.log(`  Acreditado $${monto} a cuenta ${haciaCuenta}`);

        // 4. Registrar movimiento
        await conn.query(
            'INSERT INTO movimientos (desde_cuenta, hacia_cuenta, monto, tipo, fecha) VALUES (?, ?, ?, ?, NOW())',
            [desdeCuenta, haciaCuenta, monto, 'transferencia']
        );

        // Confirmar transaccion
        await conn.commit();
        console.log("  [OK] Transaccion confirmada exitosamente");

        return { exito: true, mensaje: `Transferencia de $${monto} completada` };

    } catch (error) {
        // Revertir transaccion en caso de error
        await conn.rollback();
        console.error("  [ERROR] Transaccion revertida:", error.message);
        return { exito: false, error: error.message };

    } finally {
        conn.release();
    }
}

// Obtener saldos
async function consultarSaldos() {
    const [cuentas] = await pool.query('SELECT numero, titular, saldo FROM cuentas');
    console.log("\n=== Saldos Actuales ===");
    cuentas.forEach(c => console.log(`  ${c.numero} | ${c.titular}: $${c.saldo}`));
}

// ===== EJECUCION =====
(async () => {
    console.log("=== Transacciones en MySQL ===");

    await consultarSaldos();

    // Transferencia exitosa
    console.log("\n--- Transferencia 1 (exitosa) ---");
    const r1 = await transferir('1001', '1002', 500);
    console.log("Resultado:", r1);

    // Transferencia fallida (saldo insuficiente)
    console.log("\n--- Transferencia 2 (fallida - saldo insuficiente) ---");
    const r2 = await transferir('1001', '1002', 999999);
    console.log("Resultado:", r2);

    await consultarSaldos();
    await pool.end();
})();
