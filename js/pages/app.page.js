// ---------- Elementos del DOM ----------
const tabla = document.getElementById("tabla-dispositivos");
const mensajeVacio = document.getElementById("mensaje-vacio");
const mensajeCargando = document.getElementById("mensaje-cargando");
const mensajeGlobal = document.getElementById("mensaje-global");
const dialogo = document.getElementById("dialogo");
const form = document.getElementById("form-dispositivo");
const tituloDialogo = document.getElementById("titulo-dialogo");
const btnGuardar = document.getElementById("btn-guardar");

const ESTADOS = ["activo", "inactivo", "mantenimiento"];

let dispositivos = [];
let editandoId = null;

// ---------- Mensajes y sesión ----------
function mostrarMensaje(texto) {
  mensajeGlobal.textContent = texto;
  mensajeGlobal.classList.remove("oculto");
}

function ocultarMensaje() {
  mensajeGlobal.classList.add("oculto");
}

function sesionVencida() {
  borrarToken();
  alert("Tu sesión venció. Inicia sesión de nuevo.");
  window.location.href = "index.html";
}

// Ejecuta una petición y se encarga de los dos problemas comunes:
//  - 401: el token no sirve o venció -> vuelve al login
//  - sin conexión con la API
// Devuelve la respuesta, o null si no hay nada más que hacer.
async function llamar(peticion) {
  try {
    const r = await peticion();
    if (r.status === 401) {
      sesionVencida();
      return null;
    }
    return r;
  } catch {
    mostrarMensaje("No se pudo conectar con el servidor. Revisa que la API esté encendida.");
    return null;
  }
}

// ---------- Pintar la tabla ----------
function crearCelda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

// Lista desplegable para cambiar solo el estado (usa PATCH)
function crearSelectEstado(d) {
  const select = document.createElement("select");
  ESTADOS.forEach((estado) => {
    const opcion = document.createElement("option");
    opcion.value = estado;
    opcion.textContent = estado;
    select.appendChild(opcion);
  });
  select.value = d.estado;
  select.addEventListener("change", () => cambiarEstado(d, select));
  return select;
}

async function cambiarEstado(d, select) {
  const r = await llamar(() => actualizarDispositivo(d.id, { estado: select.value }));

  if (!r || !r.ok) {
    select.value = d.estado; // vuelve al valor anterior
    if (r) mostrarMensaje((r.datos && r.datos.error) || "No se pudo cambiar el estado");
    return;
  }

  ocultarMensaje();
  d.estado = r.datos.estado;
}

function render() {
  tabla.innerHTML = "";

  dispositivos.forEach((d) => {
    const fila = document.createElement("tr");

    fila.appendChild(crearCelda(d.nombre));
    fila.appendChild(crearCelda(d.zona));

    const tdEstado = document.createElement("td");
    tdEstado.appendChild(crearSelectEstado(d));
    fila.appendChild(tdEstado);

    fila.appendChild(crearCelda(d.litros_base));
    fila.appendChild(crearCelda(d.litros_consumidos));
    fila.appendChild(crearCelda((d.litros_base - d.litros_consumidos).toFixed(1)));

    const tdAcciones = document.createElement("td");
    tdAcciones.className = "acciones";

    const btnEditar = document.createElement("button");
    btnEditar.className = "boton boton--borde boton--chico";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirEdicion(d.id));

    const btnEliminar = document.createElement("button");
    btnEliminar.className = "boton boton--peligro boton--chico";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => eliminar(d));

    tdAcciones.append(btnEditar, btnEliminar);
    fila.appendChild(tdAcciones);

    tabla.appendChild(fila);
  });

  mensajeVacio.classList.toggle("oculto", dispositivos.length > 0);
  actualizarResumen();
}

function actualizarResumen() {
  const consumo = dispositivos.reduce((suma, d) => suma + Number(d.litros_consumidos), 0);
  const base = dispositivos.reduce((suma, d) => suma + Number(d.litros_base), 0);

  document.getElementById("total-dispositivos").textContent = dispositivos.length;
  document.getElementById("total-consumo").textContent = consumo.toFixed(1);
  document.getElementById("total-ahorro").textContent = (base - consumo).toFixed(1);
}

// ---------- Leer (GET /dispositivos) ----------
async function cargarDispositivos() {
  const r = await llamar(() => listarDispositivos());
  mensajeCargando.classList.add("oculto");
  if (!r) return;

  if (!r.ok) {
    mostrarMensaje((r.datos && r.datos.error) || "No se pudieron cargar los dispositivos");
    return;
  }

  ocultarMensaje();
  dispositivos = r.datos;
  render();
}

// ---------- Crear y editar ----------
function abrirCreacion() {
  editandoId = null;
  tituloDialogo.textContent = "Nuevo dispositivo";
  form.reset();
  limpiarErrores(form);
  dialogo.showModal();
}

// Pide el dispositivo a la API (GET /dispositivos/:id) y llena el formulario
async function abrirEdicion(id) {
  const r = await llamar(() => obtenerDispositivo(id));
  if (!r) return;

  if (r.status === 404) {
    mostrarMensaje("Ese dispositivo ya no existe.");
    cargarDispositivos();
    return;
  }
  if (!r.ok) {
    mostrarMensaje((r.datos && r.datos.error) || "No se pudo leer el dispositivo");
    return;
  }

  const d = r.datos;
  editandoId = d.id;
  tituloDialogo.textContent = "Editar dispositivo";
  limpiarErrores(form);
  form.elements.nombre.value = d.nombre;
  form.elements.zona.value = d.zona;
  form.elements.estado.value = d.estado;
  form.elements.litros_base.value = d.litros_base;
  form.elements.litros_consumidos.value = d.litros_consumidos;
  dialogo.showModal();
}

// El input devuelve texto: se convierte a número; si está vacío se manda vacío
// y es la API la que responde el error de ese campo
function aNumero(valor) {
  return valor === "" ? "" : Number(valor);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(form);

  const datos = {
    nombre: form.elements.nombre.value.trim(),
    zona: form.elements.zona.value.trim(),
    estado: form.elements.estado.value,
    litros_base: aNumero(form.elements.litros_base.value),
    litros_consumidos: aNumero(form.elements.litros_consumidos.value),
  };

  btnGuardar.disabled = true;
  const r = await llamar(() =>
    editandoId === null
      ? crearDispositivo(datos)                  // POST
      : reemplazarDispositivo(editandoId, datos) // PUT
  );
  btnGuardar.disabled = false;

  if (!r) {
    mostrarErrores(form, { general: "No se pudo conectar con el servidor" });
    return;
  }

  if (r.ok) {
    dialogo.close();
    ocultarMensaje();
    cargarDispositivos();
    return;
  }

  if (r.status === 404) {
    dialogo.close();
    mostrarMensaje("Ese dispositivo ya no existe.");
    cargarDispositivos();
    return;
  }

  // 400: cada error debajo de su campo
  mostrarErroresRespuesta(form, r.datos);
});

document.getElementById("btn-nuevo").addEventListener("click", abrirCreacion);
document.getElementById("btn-cancelar").addEventListener("click", () => dialogo.close());

// ---------- Borrar (DELETE /dispositivos/:id) ----------
async function eliminar(d) {
  if (!confirm(`¿Eliminar ${d.nombre}?`)) return;

  const r = await llamar(() => eliminarDispositivo(d.id));
  if (!r) return;

  if (r.ok || r.status === 404) {
    ocultarMensaje();
    cargarDispositivos();
    return;
  }
  mostrarMensaje((r.datos && r.datos.error) || "No se pudo eliminar el dispositivo");
}

// ---------- Inicio ----------
function iniciar() {
  const usuario = obtenerUsuario();
  document.getElementById("nombre-usuario").textContent = usuario ? usuario.correo : "";

  document.getElementById("btn-salir").addEventListener("click", () => {
    borrarToken();
    window.location.href = "index.html";
  });

  cargarDispositivos();
}

// La página solo se usa con sesión iniciada
if (!estaLogueado()) {
  window.location.href = "index.html";
} else {
  iniciar();
}
