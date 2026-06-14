// Algoritmo 1: JWT (JSON Web Tokens) - Crear y Verificar
// Descripcion: Implementa la creacion y verificacion de tokens JWT

const jwt = require('jsonwebtoken');

const SECRET_KEY = 'academia_fibonacci_secret_key_2024';
const TIEMPO_EXPIRACION = '2h';

// ===== CREAR TOKEN =====
function crearToken(usuario) {
    const payload = {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol || 'usuario',
        iat: Math.floor(Date.now() / 1000) // issued at
    };

    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: TIEMPO_EXPIRACION });
    return token;
}

// ===== VERIFICAR TOKEN =====
function verificarToken(token) {
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        return { valido: true, datos: decoded };
    } catch (error) {
        return { valido: false, error: error.message };
    }
}

// ===== DECODIFICAR SIN VERIFICAR (solo informacion) =====
function decodificarToken(token) {
    return jwt.decode(token);
}

// ===== DEMOSTRACION =====
console.log("=== JWT - JSON Web Tokens ===");

// Simular un usuario
const usuarioEjemplo = {
    id: 42,
    nombre: "Carlos Mendez",
    email: "carlos@academia.com",
    rol: "admin"
};

console.log("\n1. Usuario:", usuarioEjemplo);

// Crear token
const token = crearToken(usuarioEjemplo);
console.log("\n2. Token generado:");
console.log("   ", token);

// Decodificar para ver estructura
const decodificado = decodificarToken(token);
console.log("\n3. Contenido del token (decodificado):");
console.log("   Header:", { alg: "HS256", typ: "JWT" });
console.log("   Payload:", {
    id: decodificado.id,
    nombre: decodificado.nombre,
    email: decodificado.email,
    rol: decodificado.rol,
    iat: decodificado.iat,
    exp: decodificado.exp
});

// Verificar token valido
console.log("\n4. Verificacion del token:");
const verificacion = verificarToken(token);
console.log("   Valido:", verificacion.valido);
console.log("   Datos:", verificacion.datos);

// Verificar token invalido
console.log("\n5. Verificacion con token alterado:");
const tokenAlterado = token.slice(0, -10) + 'manipulado!!';
const verificacion2 = verificarToken(tokenAlterado);
console.log("   Valido:", verificacion2.valido);
console.log("   Error:", verificacion2.error);

// Verificar token expirado (simulado)
console.log("\n6. Token expira en:", TIEMPO_EXPIRACION);
console.log("   Tiempo de expiracion (exp):", new Date(decodificado.exp * 1000).toLocaleString());
