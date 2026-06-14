// Algoritmo 2: Modulo Matematico Personalizado
// Descripcion: Crea y exporta funciones matematicas, luego las importa y usa

// ===== Archivo: matematicas.js (modulo) =====
function sumar(a, b) {
    return a + b;
}

function restar(a, b) {
    return a - b;
}

function multiplicar(a, b) {
    return a * b;
}

function dividir(a, b) {
    if (b === 0) {
        throw new Error("No se puede dividir por cero");
    }
    return a / b;
}

function potencia(base, exponente) {
    return Math.pow(base, exponente);
}

// Exportar todo
module.exports = { sumar, restar, multiplicar, dividir, potencia };

// ===== Uso en el mismo archivo (simulando importacion) =====
const mat = require('./matematicas.js');  // En ejercicio real seria asi

console.log("=== Modulo Matematico ===");
console.log("Suma: 5 + 3 =", sumar(5, 3));
console.log("Resta: 10 - 4 =", restar(10, 4));
console.log("Multiplicacion: 6 * 7 =", multiplicar(6, 7));
console.log("Division: 20 / 4 =", dividir(20, 4));
console.log("Potencia: 2^8 =", potencia(2, 8));
