// Modelo de usuario para consultar/crear usuarios en MongoDB.
const Usuario = require('../models/Usuario')
// bcryptjs para hashear contraseñas y compararlas en login.
const bcrypt = require('bcryptjs')
// jsonwebtoken: librería para crear y firmar tokens JWT.
// Se usa en el login para generar el token que el cliente enviará en rutas protegidas.
const jwt = require('jsonwebtoken')

// Sanitiza cualquier texto antes de imprimirlo en logs.
// Evita exponer credenciales o datos sensibles de conexión.
const ocultarDatos = texto => String(texto || '')
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, '[URI_OCULTA]')
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, '[URI_OCULTA]')
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, '[HOST_OCULTO]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[IP_OCULTA]')

// Helper de validación: devuelve true si el campo no fue enviado o llegó vacío.
const esVacio = valor => valor === undefined || valor === null || valor === ''

// POST /auth/registro - Registrar un usuario
const registro = async (req, res) => {
    // Extraemos los datos enviados en el body JSON.
    const { nombre, email, password } = req.body || {}

    // Validación básica: los tres campos son obligatorios.
    if (esVacio(nombre) || esVacio(email) || esVacio(password)) {
        return res.status(400).json({
            mensaje: 'Los campos nombre, email y password son obligatorios'
        })
    }

    try {
        // Verificamos si ya existe un usuario con el mismo email.
        const usuarioExistente = await Usuario.findOne({ email })

        if (usuarioExistente) {
            // 409 Conflict: el recurso ya existe con ese identificador (email).
            return res.status(409).json({ mensaje: 'El email ya está registrado' })
        }

        // Hasheamos la contraseña antes de guardarla.
        // 10 es el costo/salt rounds; nunca se guarda la contraseña en texto plano.
        const hashedPassword = await bcrypt.hash(password, 10)

        // Creamos el usuario en la base de datos con la contraseña hasheada.
        const usuario = await Usuario.create({
            nombre,
            email,
            password: hashedPassword
        })

        // Respondemos 201 Created con datos seguros del usuario (sin password).
        return res.status(201).json({
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email
        })
    } catch (error) {
        // Respaldo por si el índice único de MongoDB detecta duplicado.
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'El email ya está registrado' })
        }
        // Errores de validación del esquema Mongoose.
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: ocultarDatos(error.message) })
        }
        // Error inesperado del servidor.
        console.error('Error al crear un usuario:', ocultarDatos(error.message))
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

// POST /auth/login - Iniciar sesión
const login = async (req, res) => {
    // Extraemos credenciales del body.
    const { email, password } = req.body || {}

    // Validamos que email y password estén presentes.
    if (esVacio(email) || esVacio(password)) {
        return res.status(400).json({
            mensaje: 'Los campos email y password son obligatorios'
        })
    }

    try {
        // Buscamos el usuario por email.
        const usuario = await Usuario.findOne({ email })

        // Si no existe, no revelamos si falló email o password: mensaje genérico.
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' })
        }

        // Comparamos la contraseña enviada con el hash almacenado en BD.
        const passwordValida = await bcrypt.compare(password, usuario.password)

        // Si no coincide, devolvemos el mismo mensaje genérico por seguridad.
        if (!passwordValida) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' })
        }

        // Generamos el JWT con payload mínimo, clave secreta y expiración de 1 hora.
        const token = jwt.sign(
            { id: usuario._id, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        // Respondemos con el token y datos seguros del usuario.
        return res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email
            }
        })
    } catch (error) {
        // Error inesperado (ej. falta JWT_SECRET, problema de BD, etc.).
        console.error('Error al iniciar sesión:', ocultarDatos(error.message))
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

// Exportamos los handlers para usarlos en authRoutes.
module.exports = {
    registro,
    login
}
