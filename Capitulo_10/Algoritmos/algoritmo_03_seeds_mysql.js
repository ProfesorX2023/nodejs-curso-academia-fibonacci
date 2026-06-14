// Algoritmo 3: Seeds y Datos de Prueba
// Descripcion: Script para poblar la base de datos con datos de prueba

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost', user: 'root', password: '', database: 'academia_db', connectionLimit: 5
});

// ===== SEEDS =====

async function ejecutarSeeds() {
    const conn = await pool.getConnection();

    try {
        console.log('=== Ejecutando Seeds ===');
        await conn.beginTransaction();

        // Limpiar tablas (cuidado en produccion!)
        console.log('Limpiando tablas...');
        await conn.query('SET FOREIGN_KEY_CHECKS = 0');
        await conn.query('TRUNCATE TABLE orden_detalles');
        await conn.query('TRUNCATE TABLE ordenes');
        await conn.query('TRUNCATE TABLE productos');
        await conn.query('TRUNCATE TABLE categorias');
        await conn.query('TRUNCATE TABLE usuarios');
        await conn.query('SET FOREIGN_KEY_CHECKS = 1');

        // Seed: Usuarios
        console.log('Creando usuarios...');
        const usuarios = [
            { nombre: 'Admin Principal', email: 'admin@academia.com', password: '$2a$10$hash', rol: 'admin' },
            { nombre: 'Carlos Mendez', email: 'carlos@email.com', password: '$2a$10$hash', rol: 'usuario' },
            { nombre: 'Ana Lopez', email: 'ana@email.com', password: '$2a$10$hash', rol: 'usuario' },
            { nombre: 'Pedro Gomez', email: 'pedro@email.com', password: '$2a$10$hash', rol: 'usuario' },
            { nombre: 'Maria Ruiz', email: 'maria@email.com', password: '$2a$10$hash', rol: 'usuario' }
        ];

        for (const u of usuarios) {
            await conn.query(
                'INSERT INTO usuarios (nombre, email, password, rol, creado_en) VALUES (?, ?, ?, ?, NOW())',
                [u.nombre, u.email, u.password, u.rol]
            );
        }

        // Seed: Categorias
        console.log('Creando categorias...');
        const categorias = [
            { nombre: 'Tecnologia', descripcion: 'Productos tecnologicos', slug: 'tecnologia' },
            { nombre: 'Hogar', descripcion: 'Articulos para el hogar', slug: 'hogar' },
            { nombre: 'Deportes', descripcion: 'Equipamiento deportivo', slug: 'deportes' },
            { nombre: 'Libros', descripcion: 'Libros y material educativo', slug: 'libros' },
            { nombre: 'Moda', descripcion: 'Ropa y accesorios', slug: 'moda' }
        ];

        for (const c of categorias) {
            await conn.query(
                'INSERT INTO categorias (nombre, descripcion, slug) VALUES (?, ?, ?)',
                [c.nombre, c.descripcion, c.slug]
            );
        }

        // Seed: Productos
        console.log('Creando productos...');
        const productos = [
            { nombre: 'Laptop Gamer Pro', descripcion: 'RTX 4060, 16GB RAM, 512GB SSD', precio: 35000, stock: 15, categoria_id: 1 },
            { nombre: 'Mouse Inalambrico', descripcion: 'Sensor 16000 DPI, RGB', precio: 599, stock: 50, categoria_id: 1 },
            { nombre: 'Teclado Mecanico', descripcion: 'Switches Cherry MX Red', precio: 1899, stock: 30, categoria_id: 1 },
            { nombre: 'Monitor 27" 144Hz', descripcion: 'IPS 1ms, G-Sync', precio: 4500, stock: 12, categoria_id: 1 },
            { nombre: 'Webcam HD', descripcion: '1080p 60fps, microfono integrado', precio: 899, stock: 25, categoria_id: 1 },
            { nombre: 'Silla Gamer', descripcion: 'Reclinable, soporte lumbar', precio: 4200, stock: 8, categoria_id: 2 },
            { nombre: 'Escritorio Ajustable', descripcion: '160x80cm, motor electrico', precio: 5500, stock: 5, categoria_id: 2 },
            { nombre: 'Lampara LED', descripcion: 'Regulable, proteccion ocular', precio: 349, stock: 40, categoria_id: 2 },
            { nombre: 'Balon Futbol', descripcion: 'Oficial FIFA, tamano 5', precio: 450, stock: 60, categoria_id: 3 },
            { nombre: 'Mancuernas 10kg', descripcion: 'Set de 2, recubrimiento de goma', precio: 899, stock: 20, categoria_id: 3 },
            { nombre: 'Libro Node.js', descripcion: 'De cero a experto, 400 paginas', precio: 599, stock: 100, categoria_id: 4 },
            { nombre: 'Curso React', descripcion: 'Video curso completo + proyectos', precio: 1299, stock: 999, categoria_id: 4 }
        ];

        for (const p of productos) {
            await conn.query(
                'INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id, creado_en) VALUES (?, ?, ?, ?, ?, NOW())',
                [p.nombre, p.descripcion, p.precio, p.stock, p.categoria_id]
            );
        }

        await conn.commit();
        console.log('Seeds ejecutados exitosamente!');
        console.log(`  Usuarios: ${usuarios.length}`);
        console.log(`  Categorias: ${categorias.length}`);
        console.log(`  Productos: ${productos.length}`);

    } catch (error) {
        await conn.rollback();
        console.error('Error en seeds:', error.message);
    } finally {
        conn.release();
        await pool.end();
    }
}

ejecutarSeeds();
