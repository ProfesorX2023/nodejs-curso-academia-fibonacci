// Algoritmo 4: Event Loop - Asincronia en Node.js
// Descripcion: Demuestra como funciona el modelo no bloqueante de Node.js

console.log("1. Inicio del programa");

setTimeout(() => {
    console.log("4. Timeout de 0ms (cola de timers)");
}, 0);

setImmediate(() => {
    console.log("5. setImmediate (cola de check)");
});

process.nextTick(() => {
    console.log("3. nextTick (microtarea de maxima prioridad)");
});

Promise.resolve().then(() => {
    console.log("3b. Promesa resuelta (microtarea)");
});

console.log("2. Fin del script sincrono");

// Orden esperado: 1, 2, 3, 3b, 4, 5
