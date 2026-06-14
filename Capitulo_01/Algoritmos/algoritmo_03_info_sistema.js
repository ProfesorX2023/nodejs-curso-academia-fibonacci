// Algoritmo 3: Informacion del Sistema con Modulos Nativos
// Descripcion: Usa os y path para obtener datos del sistema

const os = require('os');
const path = require('path');

console.log("=== Informacion del Sistema ===");
console.log("Plataforma:", os.platform());
console.log("Tipo de sistema:", os.type());
console.log("Version del sistema:", os.release());
console.log("Arquitectura:", os.arch());
console.log("CPUs disponibles:", os.cpus().length);
console.log("Memoria total (GB):", (os.totalmem() / 1024 / 1024 / 1024).toFixed(2));
console.log("Memoria libre (GB):", (os.freemem() / 1024 / 1024 / 1024).toFixed(2));
console.log("Carpeta del usuario:", os.homedir());
console.log("Tiempo encendido (horas):", (os.uptime() / 3600).toFixed(2));

// Uso de path
console.log("
=== Manejo de Rutas ===");
const ruta = path.join("proyectos", "nodejs", "src", "app.js");
console.log("Ruta unida:", ruta);
console.log("Extension:", path.extname(ruta));
console.log("Directorio:", path.dirname(ruta));
console.log("Base:", path.basename(ruta));
