// Importamos Express para crear un router.
const express = require('express')
const router = express.Router()

// Importamos los handlers del controlador de autenticación.
const {
    registro,
    login
} = require('../Controllers/authController')

// POST /auth/registro -> registra un usuario nuevo.
router.post('/registro', registro)

// POST /auth/login -> valida credenciales y devuelve un JWT.
router.post('/login', login)

// Exportamos el router para montarlo en app.js con app.use('/auth', ...).
module.exports = router
