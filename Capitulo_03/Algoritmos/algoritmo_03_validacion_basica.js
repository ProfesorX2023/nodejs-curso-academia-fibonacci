// Algoritmo 3: Validacion de Datos Manual
// Descripcion: Valida datos de entrada antes de procesar peticiones

const express = require('express');
const app = express();
app.use(express.json());

// ===== SISTEMA DE VALIDACION =====
class Validador {
    static camposObligatorios(campos) {
        return (req, res, next) => {
            const faltantes = campos.filter(c => {
                const valor = req.body[c];
                return valor === undefined || valor === null || valor === '';
            });

            if (faltantes.length > 0) {
                return res.status(400).json({
                    ok: false,
                    error: "Datos incompletos",
                    camposFaltantes: faltantes
                });
            }
            next();
        };
    }

    static tipoCorrecto(campos) {
        return (req, res, next) => {
            const errores = [];

            for (const [campo, tipo] of Object.entries(campos)) {
                const valor = req.body[campo];
                if (valor !== undefined) {
                    if (tipo === 'number' && (typeof valor !== 'number' || isNaN(valor))) {
                        errores.push(`${campo} debe ser un numero valido`);
                    }
                    if (tipo === 'string' && typeof valor !== 'string') {
                        errores.push(`${campo} debe ser texto`);
                    }
                    if (tipo === 'email' && !/^\S+@\S+\.\S+$/.test(valor)) {
                        errores.push(`${campo} debe ser un email valido`);
                    }
                }
            }

            if (errores.length > 0) {
                return res.status(400).json({ ok: false, error: "Tipos invalidos", detalles: errores });
            }
            next();
        };
    }

    static longitudMinima(campo, min) {
        return (req, res, next) => {
            const valor = req.body[campo];
            if (valor !== undefined && valor.length < min) {
                return res.status(400).json({
                    ok: false,
                    error: `${campo} debe tener al menos ${min} caracteres`
                });
            }
            next();
        };
    }

    static rangoNumerico(campo, min, max) {
        return (req, res, next) => {
            const valor = req.body[campo];
            if (valor !== undefined && (valor < min || valor > max)) {
                return res.status(400).json({
                    ok: false,
                    error: `${campo} debe estar entre ${min} y ${max}`
                });
            }
            next();
        };
    }
}

// ===== BASE DE DATOS =====
const usuarios = [];

// ===== RUTAS CON VALIDACION =====

// Registro de usuario con multiples validaciones
app.post('/api/usuarios/registro',
    Validador.camposObligatorios(['nombre', 'email', 'password']),
    Validador.tipoCorrecto({ nombre: 'string', email: 'email' }),
    Validador.longitudMinima('nombre', 3),
    Validador.longitudMinima('password', 6),
    (req, res) => {
        const { nombre, email, password, edad } = req.body;

        // Verificar email unico
        if (usuarios.find(u => u.email === email)) {
            return res.status(409).json({ ok: false, error: "El email ya esta registrado" });
        }

        const nuevo = {
            id: usuarios.length + 1,
            nombre,
            email,
            password: "***encriptado***",  // En produccion: hash con bcrypt
            edad: edad || null,
            registradoEn: new Date().toISOString()
        };

        usuarios.push(nuevo);
        const { password: _, ...usuarioSinPassword } = nuevo;
        res.status(201).json({ ok: true, mensaje: "Usuario registrado", usuario: usuarioSinPassword });
    }
);

// Crear producto con validacion
app.post('/api/productos',
    Validador.camposObligatorios(['nombre', 'precio']),
    Validador.tipoCorrecto({ nombre: 'string', precio: 'number' }),
    Validador.rangoNumerico('precio', 0, 1000000),
    (req, res) => {
        const producto = {
            id: Date.now(),
            nombre: req.body.nombre,
            precio: req.body.precio,
            descripcion: req.body.descripcion || "",
            creadoEn: new Date().toISOString()
        };
        res.status(201).json({ ok: true, producto });
    }
);

// Listar usuarios
app.get('/api/usuarios', (req, res) => {
    const sinPasswords = usuarios.map(({ password, ...u }) => u);
    res.json({ ok: true, total: usuarios.length, usuarios: sinPasswords });
});

app.listen(3000, () => console.log("API con validacion en http://localhost:3000"));
