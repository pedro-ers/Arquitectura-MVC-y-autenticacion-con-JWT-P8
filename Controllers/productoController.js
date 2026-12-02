// Importamos mongoose para validar ObjectId (formato de _id de MongoDB).
const mongoose = require("mongoose");
// Importamos el modelo Producto para consultar/crear/actualizar/eliminar en BD.
const Producto = require("../models/Producto");

// Sanitiza cualquier texto antes de imprimirlo en logs.
// Evita exponer credenciales o datos sensibles de conexión.
const ocultarDatos = (texto) =>
  String(texto || "")
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, "[URI_OCULTA]")
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, "[URI_OCULTA]")
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, "[HOST_OCULTO]")
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "[IP_OCULTA]");

// Helper de validación: devuelve true si el campo no fue enviado o llegó vacío.
const esVacio = (valor) =>
  valor === undefined || valor === null || valor === "";

// GET /productos - Listar todos los productos
const listarProductos = async (req, res) => {
  try {
    // find() sin filtros devuelve todos los documentos de la colección.
    const listaProductos = await Producto.find();
    // 200 OK: devolvemos la lista (puede ser un arreglo vacío).
    res.status(200).json(listaProductos);
  } catch (error) {
    // Error inesperado del servidor/BD.
    console.error("Error al listar productos:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// GET /productos/:id - Buscar un producto por ID
const obtenerProducto = async (req, res) => {
  // Obtenemos el id desde los parámetros de la URL (/productos/:id).
  const { id } = req.params;

  // Los _id de MongoDB son ObjectId de 24 caracteres hexadecimales.
  // Si el formato no es válido, respondemos 400 antes de consultar la BD.
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  try {
    // Buscamos el producto por su _id.
    const producto = await Producto.findById(id);

    // Si no existe, respondemos 404 Not Found.
    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    // Si existe, lo devolvemos con 200 OK.
    res.status(200).json(producto);
  } catch (error) {
    console.error("Error al buscar producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// POST /productos - Crear un producto
const crearProducto = async (req, res) => {
  // Extraemos los campos esperados del body JSON.
  const { nombre, descripcion, precio } = req.body || {};

  // Validamos campos obligatorios.
  if (esVacio(nombre) || esVacio(descripcion) || esVacio(precio)) {
    return res.status(400).json({
      mensaje: "Los campos nombre, descripcion y precio son obligatorios",
    });
  }

  // Convertimos precio a número para validar/guardar correctamente.
  const precioNumerico = parseFloat(precio);

  // Si la conversión falla, el precio no es válido.
  if (Number.isNaN(precioNumerico)) {
    return res
      .status(400)
      .json({ mensaje: "El precio debe ser un número válido" });
  }

  try {
    // create() guarda el documento y aplica las validaciones del esquema Mongoose.
    const producto = await Producto.create({
      nombre,
      descripcion,
      precio: precioNumerico,
    });
    // 201 Created: producto creado correctamente.
    res.status(201).json(producto);
  } catch (error) {
    // ValidationError: el esquema de Mongoose rechazó los datos.
    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: ocultarDatos(error.message) });
    }
    console.error("Error al crear producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// PUT /productos/:id - Actualizar un producto
const actualizarProducto = async (req, res) => {
  // Obtenemos el id del producto a actualizar.
  const { id } = req.params;

  // Validamos que el id tenga formato ObjectId válido.
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  // Extraemos los campos a actualizar.
  const { nombre, descripcion, precio } = req.body || {};

  // Validamos campos obligatorios.
  if (esVacio(nombre) || esVacio(descripcion) || esVacio(precio)) {
    return res.status(400).json({
      mensaje: "Los campos nombre, descripcion y precio son obligatorios",
    });
  }

  // Convertimos y validamos precio.
  const precioNumerico = parseFloat(precio);

  if (Number.isNaN(precioNumerico)) {
    return res
      .status(400)
      .json({ mensaje: "El precio debe ser un número válido" });
  }

  try {
    // findByIdAndUpdate busca por id y actualiza.
    // new: true -> devuelve el documento ya actualizado.
    // runValidators: true -> aplica validaciones del esquema al actualizar.
    const producto = await Producto.findByIdAndUpdate(
      id,
      { nombre, descripcion, precio: precioNumerico },
      { new: true, runValidators: true },
    );

    // Si no existe el producto, respondemos 404.
    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    // 200 OK con el producto actualizado.
    res.status(200).json(producto);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: ocultarDatos(error.message) });
    }
    console.error("Error al actualizar producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// DELETE /productos/:id - Eliminar un producto
const eliminarProducto = async (req, res) => {
  // Obtenemos el id del producto a eliminar.
  const { id } = req.params;

  // Validamos formato de ObjectId.
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  try {
    // findByIdAndDelete elimina y devuelve el documento eliminado, o null si no existía.
    const producto = await Producto.findByIdAndDelete(id);

    // Si no se encontró, respondemos 404.
    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    // 200 OK: confirmamos eliminación e incluimos el producto eliminado.
    res.status(200).json({
      mensaje: "Producto eliminado",
      producto,
    });
  } catch (error) {
    console.error("Error al eliminar producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// Exportamos todos los handlers para usarlos en routes/productoRoutes.js.
module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
