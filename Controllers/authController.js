const Usuario = require('../models/Usuario')
const bcrypt = require('bcryptjs')

// Sanitiza cualquier texto antes de imprimirlo para no exponer credenciales.
const ocultarDatos = texto => String(texto || '')
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, '[URI_OCULTA]')
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, '[URI_OCULTA]')
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, '[HOST_OCULTO]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[IP_OCULTA]')

// Devuelve true cuando un campo no fue enviado o llegó vacío.
const esVacio = valor => valor === undefined || valor === null || valor === ''

// POST /auth/registro - Registrar un usuario
const registro = async (req, res) => {
    const { nombre, email, password } = req.body || {}

    if (esVacio(nombre) || esVacio(email) || esVacio(password)) {
        return res.status(400).json({
            mensaje: 'Los campos nombre, email y password son obligatorios'
        })
    }

    try {
        const usuarioExistente = await Usuario.findOne({ email })

        if (usuarioExistente) {
            return res.status(409).json({ mensaje: 'El email ya está registrado' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const usuario = await Usuario.create({
            nombre,
            email,
            password: hashedPassword
        })

        return res.status(201).json({
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'El email ya está registrado' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: ocultarDatos(error.message) })
        }
        console.error('Error al crear un usuario:', ocultarDatos(error.message))
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

module.exports = {
    registro
}
