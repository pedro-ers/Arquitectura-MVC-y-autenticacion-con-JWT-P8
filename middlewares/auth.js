// Importamos jsonwebtoken para verificar el token JWT enviado por el cliente.
const jwt = require('jsonwebtoken')

// Middleware de autenticación.
// Se ejecuta ANTES del controlador en rutas protegidas.
// Si el token es válido, deja pasar; si no, responde con 401.
const auth = (req, res, next) => {
    // Leemos el encabezado Authorization. Ejemplo esperado: "Bearer <token>"
    const authHeader = req.headers.authorization

    // Si no se envió el encabezado, el cliente no está autenticado.
    if (!authHeader) {
        return res.status(401).json({ mensaje: 'Token no proporcionado' })
    }

    // Validamos el formato esperado: debe comenzar con "Bearer ".
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Formato de token inválido' })
    }

    // Extraemos el token quitando el prefijo "Bearer ".
    const token = authHeader.split(' ')[1]

    // Verificación extra por si el token viene vacío.
    if (!token) {
        return res.status(401).json({ mensaje: 'Token no proporcionado' })
    }

    try {
        // Verificamos la firma y expiración del token usando la clave secreta del .env.
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Guardamos los datos decodificados del token (payload) en req.usuario
        // para que los controladores siguientes puedan usarlos si lo necesitan.
        req.usuario = decoded

        // El token es válido: continuamos con el siguiente middleware/controlador.
        next()
    } catch (error) {
        // Si verify falla, el token es inválido, fue alterado o expiró.
        return res.status(401).json({ mensaje: 'Token inválido o expirado' })
    }
}

// Exportamos el middleware para usarlo en las rutas protegidas.
module.exports = auth
