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

// Importamos el middleware de autenticación para proteger rutas sensibles.
const auth = require('../middlewares/auth')

// Rutas públicas: cualquiera puede consultar productos.
router.get('/', listarProductos)
router.get('/:id', obtenerProducto)

// Rutas protegidas: requieren JWT válido en Authorization: Bearer <token>.
router.post('/', auth, crearProducto)
router.put('/:id', auth, actualizarProducto)
router.delete('/:id', auth, eliminarProducto)

// Exportamos el router para montarlo en app.js con app.use('/productos', ...).
module.exports = router
