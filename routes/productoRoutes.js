const express = require('express')
const router = express.Router()
const {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../Controllers/productoController')

router.get('/', listarProductos)
router.get('/:id', obtenerProducto)
router.post('/', crearProducto)
router.put('/:id', actualizarProducto)
router.delete('/:id', eliminarProducto)

module.exports = router
