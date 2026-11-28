const tabs = document.querySelectorAll(".tab");
const formLogin = document.getElementById("form-login");
const formRegistro = document.getElementById("form-registro");
const aviso = document.getElementById("aviso");

// Si ya hay sesión, no tiene sentido ver el login
if (estaLogueado()) {
  window.location.href = "app.html";
}

function cambiarTab(nombre) {
  const esLogin = nombre === "login";

  tabs.forEach((t) => t.classList.toggle("activo", t.dataset.tab === nombre));
  formLogin.classList.toggle("oculto", !esLogin);
  formRegistro.classList.toggle("oculto", esLogin);

  limpiarErrores(formLogin);
  limpiarErrores(formRegistro);
  aviso.classList.add("oculto");
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => cambiarTab(tab.dataset.tab));
});

// ---------- Iniciar sesión ----------
formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(formLogin);
  aviso.classList.add("oculto");

  const datos = {
    correo: formLogin.elements.correo.value.trim(),
    password: formLogin.elements.password.value,
  };

  try {
    const r = await iniciarSesion(datos);

    if (r.ok) {
      guardarToken(r.datos.token);
      window.location.href = "app.html";
      return;
    }
    mostrarErroresRespuesta(formLogin, r.datos);
  } catch {
    mostrarErrores(formLogin, { general: "No se pudo conectar con el servidor" });
  }
});

// ---------- Registrarse ----------
formRegistro.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(formRegistro);

  const datos = {
    nombre: formRegistro.elements.nombre.value.trim(),
    correo: formRegistro.elements.correo.value.trim(),
    password: formRegistro.elements.password.value,
  };

  try {
    const r = await registrarUsuario(datos);

    if (r.status === 201) {
      formRegistro.reset();
      cambiarTab("login");
      formLogin.elements.correo.value = datos.correo;
      formLogin.elements.password.focus();
      aviso.textContent = "Cuenta creada. Ahora inicia sesión.";
      aviso.classList.remove("oculto");
      return;
    }
    mostrarErroresRespuesta(formRegistro, r.datos);
  } catch {
    mostrarErrores(formRegistro, { general: "No se pudo conectar con el servidor" });
  }
});
