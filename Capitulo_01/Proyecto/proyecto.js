// Proyecto Capitulo 1: Utilidad de Linea de Comandos (CLI)
// Nombre: NodeCLI Toolkit
// Descripcion: Una herramienta de linea de comandos que usa modulos nativos
// para mostrar informacion del sistema, manejar archivos y crear logs.

const os = require('os');
const fs = require('fs');
const path = require('path');

// ===== UTILIDADES =====

function mostrarAyuda() {
    console.log(`
  ================================================
    NODECLI TOOLKIT - Utilidad de Sistema
    Academia Fibonacci - Curso Node.js
  ================================================

  Comandos disponibles:
    node proyecto.js info        - Muestra info del sistema
    node proyecto.js memoria     - Muestra uso de memoria
    node proyecto.js crear-log   - Crea archivo de log
    node proyecto.js listar [dir]- Lista archivos de un directorio
    node proyecto.js ayuda       - Muestra esta ayuda
  `);
}

function infoSistema() {
    console.log("
=== INFORMACION DEL SISTEMA ===");
    console.log(`Sistema operativo: ${os.type()} ${os.release()}`);
    console.log(`Plataforma:        ${os.platform()} (${os.arch()})`);
    console.log(`Procesadores:      ${os.cpus().length} cores`);
    console.log(`CPU Modelo:        ${os.cpus()[0].model}`);
    console.log(`Memoria total:     ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`);
    console.log(`Memoria libre:     ${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB`);
    console.log(`Uso de memoria:    ${((1 - os.freemem() / os.totalmem()) * 100).toFixed(1)}%`);
    console.log(`Directorio home:   ${os.homedir()}`);
    console.log(`Tiempo activo:     ${(os.uptime() / 3600).toFixed(2)} horas`);
    console.log("================================
");
}

function usoMemoria() {
    const uso = process.memoryUsage();
    console.log("
=== USO DE MEMORIA (Node.js) ===");
    console.log(`RSS (Resident Set):       ${(uso.rss / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Heap Total:               ${(uso.heapTotal / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Heap Usado:               ${(uso.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`External (C++ objects):   ${(uso.external / 1024 / 1024).toFixed(2)} MB`);
    console.log("===================================
");
}

function crearLog() {
    const logDir = path.join(__dirname, 'logs');
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir);
        console.log("Carpeta logs/ creada.");
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const logFile = path.join(logDir, `log-${timestamp}.txt`);

    const contenido = `
    [${new Date().toLocaleString()}] Log de sistema
    ------------------------------------------------
    Node.js:    ${process.version}
    Plataforma: ${process.platform}
    PID:        ${process.pid}
    Directorio: ${process.cwd()}
    Memoria:    ${JSON.stringify(process.memoryUsage(), null, 2)}
    ------------------------------------------------
    `;

    fs.writeFileSync(logFile, contenido);
    console.log(`Log creado: ${logFile}`);
}

function listarArchivos(directorio = __dirname) {
    console.log(`
=== Archivos en: ${directorio} ===`);
    try {
        const items = fs.readdirSync(directorio, { withFileTypes: true });

        console.log(`
Directorios (${items.filter(i => i.isDirectory()).length}):`);
        items.filter(i => i.isDirectory()).forEach(d => console.log(`  [DIR] ${d.name}`));

        console.log(`
Archivos (${items.filter(i => i.isFile()).length}):`);
        items.filter(i => i.isFile()).forEach(f => {
            const stats = fs.statSync(path.join(directorio, f.name));
            console.log(`  ${f.name} - ${(stats.size / 1024).toFixed(2)} KB - ${stats.mtime.toLocaleDateString()}`);
        });
    } catch (err) {
        console.error("Error:", err.message);
    }
    console.log("================================
");
}

// ===== ENTRADA PRINCIPAL =====
const comando = process.argv[2];
const arg = process.argv[3];

switch (comando) {
    case 'info':
        infoSistema();
        break;
    case 'memoria':
        usoMemoria();
        break;
    case 'crear-log':
        crearLog();
        break;
    case 'listar':
        listarArchivos(arg);
        break;
    case 'ayuda':
    default:
        mostrarAyuda();
        break;
}
