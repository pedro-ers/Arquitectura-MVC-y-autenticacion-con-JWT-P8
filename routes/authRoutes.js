const express = require('express')
const router = express.Router()
const {
    registro
} = require('../Controllers/authController')

router.post('/registro', registro)

module.exports = router
