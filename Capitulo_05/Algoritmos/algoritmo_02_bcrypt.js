// Algoritmo 2: Encriptacion de Contrasenas con bcryptjs
// Descripcion: Hash y comparacion de contrasenas de forma segura

const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10; // Numero de rondas de hashing (2^10 iteraciones)

// ===== FUNCIONES =====

async function encriptarPassword(password) {
    // Generar salt y hacer hash en un solo paso
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash;
}

async function verificarPassword(password, hash) {
    // Comparar password con el hash
    const coincide = await bcrypt.compare(password, hash);
    return coincide;
}

async function encriptarManual(password) {
    // Paso a paso: primero salt, luego hash
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    console.log("  Salt generado:", salt);

    const hash = await bcrypt.hash(password, salt);
    console.log("  Hash resultante:", hash);

    return hash;
}

// ===== DEMOSTRACION =====
async function demostracion() {
    console.log("=== bcryptjs - Encriptacion de Passwords ===");

    const passwordOriginal = "MiPasswordSeguro123!";
    console.log("\n1. Password original:", passwordOriginal);

    // Encriptar
    console.log("\n2. Encriptando (paso a paso):");
    const hash = await encriptarManual(passwordOriginal);

    console.log("\n3. Encriptacion rapida:");
    const hash2 = await encriptarPassword(passwordOriginal);
    console.log("   Hash:", hash2);
    console.log("   Nota: Cada vez genera un hash diferente por el salt aleatorio");

    // Verificar password correcto
    console.log("\n4. Verificando password correcto:");
    const esCorrecto = await verificarPassword(passwordOriginal, hash);
    console.log("   Resultado:", esCorrecto ? "✓ COINCIDE" : "✗ No coincide");

    // Verificar password incorrecto
    console.log("\n5. Verificando password incorrecto:");
    const esIncorrecto = await verificarPassword("passwordEquivocado", hash);
    console.log("   Resultado:", esIncorrecto ? "✓ COINCIDE" : "✗ No coincide");

    // Comparar tiempos con diferentes salt rounds
    console.log("\n6. Comparando tiempos de hashing:");
    for (const rounds of [4, 8, 10, 12]) {
        const inicio = Date.now();
        await bcrypt.hash(passwordOriginal, rounds);
        const fin = Date.now();
        console.log(`   Salt rounds=${rounds}: ${fin - inicio}ms`);
    }

    // Importancia de bcrypt
    console.log("\n7. Por que bcrypt?");
    console.log("   - El salt aleatorio evita ataques de rainbow table");
    console.log("   - Es lento a proposito (resistente a fuerza bruta)");
    console.log("   - El hash incluye el salt: no hace falta guardarlo aparte");
    console.log("   - Es unidireccional: NO se puede desencriptar");
}

demostracion().catch(console.error);
