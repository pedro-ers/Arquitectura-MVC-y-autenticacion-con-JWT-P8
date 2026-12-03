// Importamos jsonwebtoken para verificar el token JWT enviado por el cliente.
const jwt = require('jsonwebtoken')

// Middleware de autenticación.
// Un middleware es una función que se ejecuta entre la petición y el controlador final.
// Recibe (req, res, next):
// - req: datos de la petición del cliente.
// - res: objeto para enviar la respuesta.
// - next(): permite continuar al siguiente middleware/controlador si todo está bien.
// Este middleware protege rutas verificando que el cliente envíe un JWT válido.
const auth = (req, res, next) => {
    // Obtenemos el encabezado Authorization de la petición.
    // El cliente debe enviarlo con el formato: "Bearer <token>"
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
