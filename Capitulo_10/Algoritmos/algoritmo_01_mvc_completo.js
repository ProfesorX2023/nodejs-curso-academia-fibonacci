// Algoritmo 1: Estructura MVC Completa
// Descripcion: Arquitectura Modelo-Vista-Controlador para Express

// ===== MODELO (models/Usuario.js) =====
class UsuarioModelo {
    constructor(db) {
        this.db = db; // Conexion a MySQL
    }

    async crear(datos) {
        const [resultado] = await this.db.query(
            'INSERT INTO usuarios (nombre, email, password, rol, creado_en) VALUES (?, ?, ?, ?, NOW())',
            [datos.nombre, datos.email, datos.password, datos.rol || 'usuario']
        );
        return { id: resultado.insertId, ...datos };
    }

    async obtenerPorId(id) {
        const [filas] = await this.db.query('SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?', [id]);
        return filas[0] || null;
    }

    async obtenerPorEmail(email) {
        const [filas] = await this.db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        return filas[0] || null;
    }

    async listar({ pagina = 1, limite = 10, buscar = '' } = {}) {
        const offset = (pagina - 1) * limite;
        let sql = 'SELECT id, nombre, email, rol, creado_en FROM usuarios';
        const params = [];

        if (buscar) {
            sql += ' WHERE nombre LIKE ? OR email LIKE ?';
            params.push(`%${buscar}%`, `%${buscar}%`);
        }

        sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
        params.push(limite, offset);

        const [filas] = await this.db.query(sql, params);
        const [total] = await this.db.query('SELECT COUNT(*) AS total FROM usuarios');

        return {
            usuarios: filas,
            paginacion: { pagina, limite, total: total[0].total }
        };
    }

    async actualizar(id, cambios) {
        const campos = Object.keys(cambios).map(c => `${c} = ?`).join(', ');
        const valores = Object.values(cambios);
        await this.db.query(`UPDATE usuarios SET ${campos} WHERE id = ?`, [...valores, id]);
        return this.obtenerPorId(id);
    }

    async eliminar(id) {
        await this.db.query('DELETE FROM usuarios WHERE id = ?', [id]);
        return { eliminado: true };
    }
}

// ===== CONTROLADOR (controllers/usuarios.controller.js) =====
class UsuarioControlador {
    constructor(modelo) {
        this.modelo = modelo;
    }

    async crear(req, res, next) {
        try {
            const { nombre, email, password } = req.body;

            // Validar
            if (!nombre || !email || !password) {
                return res.status(400).json({ ok: false, error: 'Datos incompletos' });
            }

            // Verificar email unico
            const existe = await this.modelo.obtenerPorEmail(email);
            if (existe) return res.status(409).json({ ok: false, error: 'Email ya registrado' });

            const usuario = await this.modelo.crear({ nombre, email, password });
            res.status(201).json({ ok: true, usuario });
        } catch (error) {
            next(error);
        }
    }

    async listar(req, res, next) {
        try {
            const resultado = await this.modelo.listar(req.query);
            res.json({ ok: true, ...resultado });
        } catch (error) {
            next(error);
        }
    }

    async obtener(req, res, next) {
        try {
            const usuario = await this.modelo.obtenerPorId(req.params.id);
            if (!usuario) return res.status(404).json({ ok: false, error: 'No encontrado' });
            res.json({ ok: true, usuario });
        } catch (error) {
            next(error);
        }
    }

    async actualizar(req, res, next) {
        try {
            const usuario = await this.modelo.actualizar(req.params.id, req.body);
            res.json({ ok: true, usuario });
        } catch (error) {
            next(error);
        }
    }

    async eliminar(req, res, next) {
        try {
            await this.modelo.eliminar(req.params.id);
            res.json({ ok: true, mensaje: 'Usuario eliminado' });
        } catch (error) {
            next(error);
        }
    }
}

// ===== RUTAS (routes/usuarios.routes.js) =====
function crearUsuarioRoutes(db) {
    const express = require('express');
    const router = express.Router();

    const modelo = new UsuarioModelo(db);
    const controlador = new UsuarioControlador(modelo);

    router.post('/', (req, res, next) => controlador.crear(req, res, next));
    router.get('/', (req, res, next) => controlador.listar(req, res, next));
    router.get('/:id', (req, res, next) => controlador.obtener(req, res, next));
    router.put('/:id', (req, res, next) => controlador.actualizar(req, res, next));
    router.delete('/:id', (req, res, next) => controlador.eliminar(req, res, next));

    return router;
}

module.exports = { UsuarioModelo, UsuarioControlador, crearUsuarioRoutes };
