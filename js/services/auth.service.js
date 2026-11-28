// POST /auth/registro  ->  201 | 400 con errores por campo
function registrarUsuario(datos) {
  return pedir("/auth/registro", { metodo: "POST", cuerpo: datos });
}

// POST /auth/login  ->  200 con { token } | 401
function iniciarSesion(datos) {
  return pedir("/auth/login", { metodo: "POST", cuerpo: datos });
}
