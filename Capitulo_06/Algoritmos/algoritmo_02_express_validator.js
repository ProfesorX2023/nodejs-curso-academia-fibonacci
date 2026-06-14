// Algoritmo 2: Validacion de Datos con express-validator
// Descripcion: Valida y sanitiza datos de entrada de forma declarativa

const express = require('express');
const { body, param, validationResult, matchedData } = require('express-validator');
const app = express();
app.use(express.json());

// ===== MIDDLEWARE DE RESULTADOS =====
const manejarErrores = (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
        return res.status(400).json({
            ok: false,
            error: "Datos de entrada invalidos",
            detalles: errores.array().map(e => ({
                campo: e.path,
                mensaje: e.msg,
                valor: e.value
            }))
        });
    }
    // Solo datos validados (filtra campos no esperados)
    req.datosValidados = matchedData(req);
    next();
};

// ===== RUTAS CON VALIDACION =====

// Registro de usuario con validaciones completas
app.post('/api/usuarios',
    [
        body('nombre')
            .trim()
            .notEmpty().withMessage('El nombre es obligatorio')
            .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
            .matches(/^[a-zA-Z\s]+$/).withMessage('El nombre solo puede contener letras'),

        body('email')
            .trim()
            .notEmpty().withMessage('El email es obligatorio')
            .isEmail().withMessage('Debe ser un email valido')
            .normalizeEmail()
            .toLowerCase(),

        body('password')
            .notEmpty().withMessage('El password es obligatorio')
            .isLength({ min: 6 }).withMessage('Minimo 6 caracteres')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage(
                'Debe contener al menos una mayuscula, una minuscula y un numero'
            ),

        body('edad')
            .optional()
            .isInt({ min: 13, max: 120 }).withMessage('Edad debe ser entre 13 y 120'),

        body('rol')
            .optional()
            .isIn(['usuario', 'moderador', 'admin']).withMessage('Rol invalido'),

        body('sitioWeb')
            .optional()
            .isURL().withMessage('Debe ser una URL valida'),

        manejarErrores
    ],
    (req, res) => {
        // req.datosValidados solo tiene los campos validados (seguridad)
        res.status(201).json({
            ok: true,
            mensaje: "Usuario creado",
            datos: req.datosValidados
        });
    }
);

// Validacion de parametros de ruta
app.get('/api/productos/:id',
    [
        param('id').isInt({ min: 1 }).withMessage('ID debe ser un numero entero positivo'),
        manejarErrores
    ],
    (req, res) => {
        res.json({ ok: true, productoId: req.datosValidados.id });
    }
);

// Validacion de login
app.post('/api/login',
    [
        body('email').isEmail().withMessage('Email invalido').normalizeEmail(),
        body('password').notEmpty().withMessage('Password requerido'),
        manejarErrores
    ],
    (req, res) => {
        res.json({ ok: true, mensaje: "Login valido", email: req.datosValidados.email });
    }
);

// Validacion de producto
app.post('/api/productos',
    [
        body('nombre').trim().notEmpty().withMessage('Nombre requerido').isLength({ max: 200 }),
        body('precio').isFloat({ min: 0.01 }).withMessage('Precio debe ser mayor a 0'),
        body('stock').optional().isInt({ min: 0 }).withMessage('Stock debe ser 0 o mayor'),
        body('categoria').optional().isIn(['tecnologia', 'ropa', 'hogar', 'deportes']),
        body('descripcion').optional().trim().escape(), // Sanitiza HTML
        manejarErrores
    ],
    (req, res) => {
        res.status(201).json({ ok: true, producto: req.datosValidados });
    }
);

app.listen(3000, () => console.log("API con validaciones en http://localhost:3000"));
