// Importamos Express para crear un router.
const express = require('express')
const router = express.Router()

// Importamos los handlers del controlador de productos.
const {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../Controllers/productoController')

// Importamos el middleware de autenticación.
// Se usará como paso intermedio en rutas que deben estar protegidas.
const auth = require('../middlewares/auth')

// Rutas públicas: no requieren token, cualquiera puede consultar productos.
router.get('/', listarProductos)
router.get('/:id', obtenerProducto)

// Rutas protegidas: antes de ejecutar el controlador, se ejecuta "auth".
// Si el token es válido, auth llama a next() y continúa al controlador.
// Si no es válido o falta, auth responde 401 y el controlador no se ejecuta.
router.post('/', auth, crearProducto)
router.put('/:id', auth, actualizarProducto)
router.delete('/:id', auth, eliminarProducto)

// Exportamos el router para montarlo en app.js con app.use('/productos', ...).
module.exports = router
