// Algoritmo 5: Manejo de Archivos con fs
// Descripcion: Lee, escribe, verifica y elimina archivos

const fs = require('fs');
const path = require('path');

// 1. Crear un archivo
console.log("=== Manejo de Archivos (fs) ===");

const datos = {
    proyecto: "Mi Primera App Node",
    version: "1.0.0",
    autor: "Academia Fibonacci",
    fecha: new Date().toISOString()
};

const archivo = path.join(__dirname, 'datos.json');

// Escribir archivo
fs.writeFileSync(archivo, JSON.stringify(datos, null, 2));
console.log("Archivo creado:", archivo);

// Verificar si existe
if (fs.existsSync(archivo)) {
    console.log("El archivo existe.");

    // Leer archivo
    const contenido = fs.readFileSync(archivo, 'utf8');
    console.log("Contenido:");
    console.log(contenido);

    // Estadisticas
    const stats = fs.statSync(archivo);
    console.log("Tamano:", stats.size, "bytes");
    console.log("Creado:", stats.birthtime);
}

// Listar archivos del directorio
const archivos = fs.readdirSync(__dirname);
console.log("
Archivos en este directorio:", archivos.filter(f => f.endsWith('.js')));

console.log("
Operaciones completadas exitosamente.");
