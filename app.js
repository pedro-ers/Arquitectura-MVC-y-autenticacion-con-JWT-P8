// ============================================================
// Variables de entorno
// ============================================================
// Carga las claves de .env en process.env antes de leerlas.
require('dotenv').config()

// ============================================================
// Importación de Express y configuración del servidor
// ============================================================
const express = require('express')
const app = express()

// Middleware para interpretar cuerpos JSON.
// El JSON enviado por el cliente queda disponible en req.body.
app.use(express.json())

// ============================================================
// Conexión a MongoDB con Mongoose
// ============================================================
// mongoose.connect() devuelve una Promise: .then() se ejecuta si la
// conexión se establece y .catch() si falla.
const mongoose = require('mongoose')
const MONGODB_URI = process.env.MONGODB_URI

// Sanitiza cualquier texto antes de imprimirlo para no exponer credenciales.
const ocultarDatos = texto => String(texto || '')
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, '[URI_OCULTA]')
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, '[URI_OCULTA]')
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, '[HOST_OCULTO]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[IP_OCULTA]')

if (!MONGODB_URI) {
    console.error('Error: MONGODB_URI no está definida en .env')
} else {
    mongoose.connect(MONGODB_URI)
        .then(() => console.log('Conexión a MongoDB establecida correctamente'))
        .catch(error => {
            console.error('Error al conectar con MongoDB:', error.name || 'desconocido')
            console.error('  code:', error.code || '(undefined)')
            console.error('  syscall:', error.syscall || '(undefined)')
            console.error('  message:', ocultarDatos(error.message))
            if (error.cause) {
                console.error('  cause.name:', error.cause.name || '(undefined)')
                console.error('  cause.code:', error.cause.code || '(undefined)')
                console.error('  cause.syscall:', error.cause.syscall || '(undefined)')
            }
            console.error('Revisa MONGODB_URI en .env y el acceso en Atlas (IP permitida y credenciales).')
        })
}

// ============================================================
// Rutas
// ============================================================
app.use('/productos', require('./routes/productoRoutes'))

app.use('/auth', require('./routes/authRoutes'))

// ============================================================
// Inicio del servidor
// ============================================================
app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000')
})
