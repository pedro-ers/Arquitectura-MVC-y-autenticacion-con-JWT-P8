// Importamos Mongoose para definir el esquema y el modelo del usuario.
const mongoose = require('mongoose')

// Definimos el esquema: la estructura que tendrá cada documento en la colección "usuarios".
const usuarioSchema = new mongoose.Schema({
    // Nombre del usuario. Es texto obligatorio.
    nombre: {
        type: String,
        required: true
    },
    // Email del usuario. Es obligatorio y debe ser único en la base de datos.
    // "unique: true" crea un índice único en MongoDB para evitar duplicados.
    email: {
        type: String,
        required: true,
        unique: true
    },
    // Contraseña del usuario. Es obligatoria.
    // IMPORTANTE: aquí se debe guardar el hash bcrypt, nunca el texto plano.
    password: {
        type: String,
        required: true
    }
})

// Creamos el modelo "Usuario". Mongoose usará la colección "usuarios".
const Usuario = mongoose.model('Usuario', usuarioSchema)

// Exportamos el modelo para usarlo en controladores (registro, login, etc.).
module.exports = Usuario
