const mongoose = require("mongoose");
const Producto = require("../models/Producto");

// Sanitiza cualquier texto antes de imprimirlo para no exponer credenciales.
const ocultarDatos = (texto) =>
  String(texto || "")
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@[^\s]+/gi, "[URI_OCULTA]")
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, "[URI_OCULTA]")
    .replace(/[A-Za-z0-9.-]+\.mongodb\.net/gi, "[HOST_OCULTO]")
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "[IP_OCULTA]");

// Devuelve true cuando un campo no fue enviado o llegó vacío.
const esVacio = (valor) =>
  valor === undefined || valor === null || valor === "";

// GET /productos - Listar todos los productos
const listarProductos = async (req, res) => {
  try {
    // find() sin filtros devuelve todos los documentos de la colección.
    const listaProductos = await Producto.find();
    res.status(200).json(listaProductos);
  } catch (error) {
    console.error("Error al listar productos:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// GET /productos/:id - Buscar un producto por ID
const obtenerProducto = async (req, res) => {
  const { id } = req.params;

  // Los _id de MongoDB son ObjectId de 24 caracteres hexadecimales.
  // Si el formato no es válido, respondemos 400 antes de consultar.
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  try {
    const producto = await Producto.findById(id);

    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    res.status(200).json(producto);
  } catch (error) {
    console.error("Error al buscar producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// POST /productos - Crear un producto
const crearProducto = async (req, res) => {
  const { nombre, descripcion, precio } = req.body || {};

  if (esVacio(nombre) || esVacio(descripcion) || esVacio(precio)) {
    return res.status(400).json({
      mensaje: "Los campos nombre, descripcion y precio son obligatorios",
    });
  }

  const precioNumerico = parseFloat(precio);

  if (Number.isNaN(precioNumerico)) {
    return res
      .status(400)
      .json({ mensaje: "El precio debe ser un número válido" });
  }

  try {
    // create() guarda el documento y aplica las validaciones del esquema.
    const producto = await Producto.create({
      nombre,
      descripcion,
      precio: precioNumerico
    });
    res.status(201).json(producto);
  } catch (error) {
        if (error.name === "ValidationError") {
        return res.status(400).json({ mensaje: ocultarDatos(error.message) });
    }
    console.error("Error al crear producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

// PUT /productos/:id - Actualizar un producto
const actualizarProducto = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  const { nombre, descripcion, precio } = req.body || {};

  if (esVacio(nombre) || esVacio(descripcion) || esVacio(precio)) {
    return res.status(400).json({
      mensaje: "Los campos nombre, descripcion y precio son obligatorios",
    });
  }

  const precioNumerico = parseFloat(precio);

  if (Number.isNaN(precioNumerico)) {
    return res
      .status(400)
      .json({ mensaje: "El precio debe ser un número válido" });
  }

  try {
    // new: true devuelve el documento ya actualizado.
    // runValidators: true aplica las reglas del esquema también al actualizar.
    const producto = await Producto.findByIdAndUpdate(
      id,
      { nombre, descripcion, precio: precioNumerico },
      { new: true, runValidators: true },
    );

    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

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
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: "ID no válido" });
  }

  try {
    // findByIdAndDelete devuelve el documento eliminado o null.
    const producto = await Producto.findByIdAndDelete(id);

    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    res.status(200).json({
      mensaje: "Producto eliminado",
      producto,
    });
  } catch (error) {
    console.error("Error al eliminar producto:", ocultarDatos(error.message));
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
