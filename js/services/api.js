// Función común para todos los fetch.
// Devuelve { ok, status, datos } y NO lanza error cuando la API responde 400, 401, 404...
// (solo falla si no hay conexión con el servidor)
async function pedir(ruta, { metodo = "GET", cuerpo, conToken = false } = {}) {
  const opciones = { method: metodo, headers: {} };

  if (cuerpo !== undefined) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }

  if (conToken) {
    const token = obtenerToken();
    if (token) opciones.headers["Authorization"] = `Bearer ${token}`;
  }

  const respuesta = await fetch(API_URL + ruta, opciones);

  // 204 No Content no trae cuerpo
  let datos = null;
  if (respuesta.status !== 204) {
    try {
      datos = await respuesta.json();
    } catch {
      datos = null;
    }
  }

  return { ok: respuesta.ok, status: respuesta.status, datos };
}
