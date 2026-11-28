// Los 6 endpoints de /dispositivos. Todos envían el token en el encabezado Authorization.

// GET /dispositivos
function listarDispositivos() {
  return pedir("/dispositivos", { conToken: true });
}

// GET /dispositivos/:id
function obtenerDispositivo(id) {
  return pedir(`/dispositivos/${id}`, { conToken: true });
}

// POST /dispositivos
function crearDispositivo(datos) {
  return pedir("/dispositivos", { metodo: "POST", cuerpo: datos, conToken: true });
}

// PUT /dispositivos/:id  (reemplaza todos los campos)
function reemplazarDispositivo(id, datos) {
  return pedir(`/dispositivos/${id}`, { metodo: "PUT", cuerpo: datos, conToken: true });
}

// PATCH /dispositivos/:id  (cambia solo los campos enviados)
function actualizarDispositivo(id, cambios) {
  return pedir(`/dispositivos/${id}`, { metodo: "PATCH", cuerpo: cambios, conToken: true });
}

// DELETE /dispositivos/:id  ->  204
function eliminarDispositivo(id) {
  return pedir(`/dispositivos/${id}`, { metodo: "DELETE", conToken: true });
}
