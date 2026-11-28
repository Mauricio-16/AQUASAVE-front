function limpiarErrores(form) {
  form.querySelectorAll("[data-error]").forEach((el) => (el.textContent = ""));
  form.querySelectorAll(".invalido").forEach((el) => el.classList.remove("invalido"));
}

// Pone cada mensaje debajo de su campo: { nombre: "...", zona: "..." }
// Si un campo no tiene su espacio en el formulario, el mensaje va al espacio "general".
function mostrarErrores(form, errores) {
  Object.entries(errores).forEach(([campo, mensaje]) => {
    const espacio =
      form.querySelector(`[data-error="${campo}"]`) ??
      form.querySelector('[data-error="general"]');
    if (espacio) espacio.textContent = mensaje;

    const input = form.elements[campo];
    if (input) input.classList.add("invalido");
  });
}

// Muestra lo que respondió la API: { errores: {...} } o solo { error: "..." }
function mostrarErroresRespuesta(form, datos) {
  if (datos && datos.errores) {
    mostrarErrores(form, datos.errores);
  } else {
    mostrarErrores(form, { general: (datos && datos.error) || "Ocurrió un error inesperado" });
  }
}
