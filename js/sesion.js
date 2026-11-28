// Guarda y borra el token en localStorage (es lo único que se guarda ahí)
const CLAVE_TOKEN = "token";

function guardarToken(token) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN);
}

// Un JWT tiene tres partes separadas por puntos: encabezado.datos.firma
// La del medio guarda los datos del usuario, por ejemplo { id, correo, exp }
function obtenerUsuario() {
  const token = obtenerToken();
  if (!token) return null;

  try {
    const datos = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(datos));
  } catch {
    return null;
  }
}

// true si hay token y todavía no venció
function estaLogueado() {
  const usuario = obtenerUsuario();
  if (!usuario) return false;

  if (usuario.exp && usuario.exp * 1000 < Date.now()) {
    borrarToken();
    return false;
  }
  return true;
}
