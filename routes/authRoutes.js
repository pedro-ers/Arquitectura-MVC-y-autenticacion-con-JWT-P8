// Importamos Express para usar su sistema de rutas.
const express = require('express')

// Creamos un router: un "mini enrutador" de Express.
// Sirve para definir rutas en un archivo separado y mantener app.js más limpio.
// Luego este router se monta en app.js con: app.use('/auth', require('./routes/authRoutes'))
const router = express.Router()

// Importamos los handlers del controlador de autenticación.
// El controlador contiene la lógica; el router solo indica qué función ejecutar en cada ruta.
const {
    registro,
    login
} = require('../Controllers/authController')

// Define la ruta POST /registro dentro de este router.
// Al montarse en /auth, la ruta final queda como: POST /auth/registro
router.post('/registro', registro)

// Define la ruta POST /login dentro de este router.
// Al montarse en /auth, la ruta final queda como: POST /auth/login
router.post('/login', login)

// Exportamos el router para poder montarlo en app.js.
module.exports = router
