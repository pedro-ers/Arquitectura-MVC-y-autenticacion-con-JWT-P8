// ============================================================
// Variables de entorno
// ============================================================
// Carga las claves definidas en .env dentro de process.env.
// Debe ejecutarse antes de leer variables como MONGODB_URI o JWT_SECRET.
require('dotenv').config()

// ============================================================
// Importación de Express y configuración del servidor
// ============================================================
const express = require('express')
// Creamos la instancia principal de la aplicación Express.
const app = express()

// Middleware global para interpretar cuerpos JSON.
// Sin esto, req.body sería undefined en peticiones con JSON.
app.use(express.json())

// ============================================================
// Conexión a MongoDB con Mongoose
// ============================================================
// mongoose.connect() devuelve una Promise: .then() si conecta, .catch() si falla.
const mongoose = require('mongoose')
const MONGODB_URI = process.env.MONGODB_URI

// Sanitiza texto antes de imprimirlo en logs para no exponer credenciales.
// Oculta URIs de MongoDB, hosts y direcciones IP.
const ocultarDatos = texto => String(texto || '')
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, '[URI_OCULTA]')
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, '[URI_OCULTA]')
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, '[HOST_OCULTO]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[IP_OCULTA]')

// Validamos que exista la URI antes de intentar conectar.
if (!MONGODB_URI) {
    console.error('Error: MONGODB_URI no está definida en .env')
} else {
    mongoose.connect(MONGODB_URI)
        .then(() => console.log('Conexión a MongoDB establecida correctamente'))
        .catch(error => {
            // Logueamos detalles útiles del error, pero sanitizados.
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
// Montamos el router de productos bajo /productos.
// Ej: GET /productos, POST /productos, PUT /productos/:id, etc.
app.use('/productos', require('./routes/productoRoutes'))

// Montamos el router de autenticación bajo /auth.
// Ej: POST /auth/registro, POST /auth/login
app.use('/auth', require('./routes/authRoutes'))

// ============================================================
// Inicio del servidor
// ============================================================
// Levanta el servidor HTTP en el puerto 3000.
app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000')
})
