# AQUASAVE (front-end)

Página web del proyecto AQUASAVE: registro e inicio de sesión, y gestión (CRUD) de dispositivos
que ahorran agua. Consume la API de AQUASAVE con `fetch`; `localStorage` solo guarda el token.

## Requisitos
- La API de AQUASAVE (repositorio del back-end) encendida con `npm run dev`.
- Un navegador. Para abrir la página puedes usar la extensión Live Server de VS Code
  (clic derecho en `index.html` → *Open with Live Server*) o abrir `index.html` directamente.

## Cómo ejecutarlo
1. Enciende la API y comprueba que responde en `http://localhost:3000`.
2. Si tu API usa otro puerto, cámbialo en `js/config.js` (variable `API_URL`).
3. Abre `index.html`, crea una cuenta en **Registrarse** e inicia sesión.
4. En el panel puedes crear, editar, cambiar el estado y borrar dispositivos.

## Cómo se usa cada endpoint
| Acción en la página | Petición |
|---|---|
| Ver la lista | `GET /dispositivos` |
| Abrir "Editar" (carga los datos) | `GET /dispositivos/:id` |
| Guardar un dispositivo nuevo | `POST /dispositivos` |
| Guardar cambios en "Editar" | `PUT /dispositivos/:id` |
| Cambiar el estado desde la tabla | `PATCH /dispositivos/:id` |
| Eliminar | `DELETE /dispositivos/:id` |
| Registrarse / Iniciar sesión | `POST /auth/registro` · `POST /auth/login` |

El token se envía en el encabezado `Authorization: Bearer <token>`.
Cuando la API responde 400, cada mensaje de error aparece debajo de su campo.
Solo un administrador puede eliminar dispositivos; si tu usuario no lo es, la página muestra el mensaje de la API (403).

## Estructura
```
aquasave-front/
├── index.html          login y registro
├── app.html            el CRUD
├── css/styles.css
└── js/
    ├── config.js       la URL de la API
    ├── sesion.js       guarda y borra el token
    ├── pages/          DOM y eventos
    │   ├── errores.js
    │   ├── index.page.js
    │   └── app.page.js
    └── services/       todos los fetch
        ├── api.js
        ├── auth.service.js
        └── dispositivos.service.js
```