# Práctica 24 El gimnasio instalable

La app de React del Gimnasio Titanes se convirtió en una PWA con el código base adjunto como punto de partida y el ejemplo completo de clase como referencia. Incluye instalación, catálogo sin red, aviso de conectividad, compartir y vibración después de una inscripción confirmada.

## Ejecutar la práctica

Se comprobó con Node 24.22.3, Vite 8.3.4, React 19 y vite-plugin-pwa 2.0.0. Se conservan las versiones del archivo de bloqueo del material de clase.

### Backend

Extraer `recursos/gimnasio-backend.zip` en una carpeta independiente. Copiar `.env.ejemplo` a `.env`, configurar MySQL y un JWT_SECRET local. Crear una base exclusiva llamada `gimnasio_practica24` con utf8mb4. Después:

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run build
npm run start:prod
```

La API debe quedar en `http://localhost:3000`; el backend adjunto admite CORS de `localhost:4173` y `localhost:5173`. El seeder reinicia esa base de demostración: cargarlo solo en la base exclusiva del ejercicio. Incluye ocho clases, dieciséis horarios y las cuentas ficticias de clase. Para probar una inscripción: `karla@itson.mx`, contraseña `gimnasio2026`.

### Frontend

En la carpeta `practica24`:

```sh
npm ci
npm run build
npm run preview
```

Abrir [localhost:4173](http://localhost:4173). Se usa build y preview para comprobar la PWA. `npm run dev` queda disponible en 5173 para desarrollar.

Si la API usa otra dirección, copiar `.env.ejemplo` a `.env.local`, cambiar `VITE_API_URL` y compilar otra vez. La configuración lee la misma variable para las peticiones y para las reglas del service worker; normaliza la barra final y escapa la URL antes de construir las expresiones regulares.

## Instalación y funcionamiento sin conexión

1. Abrir la versión compilada con red y esperar a que se active `sw.js`. Visitar el catálogo y un detalle para guardar sus respuestas. Las imágenes se guardan conforme se cargan; al recorrer el catálogo se cargan las ocho.
2. Pulsar **Instalar app** cuando Chrome o Edge lo ofrezcan. El botón guarda un evento `beforeinstallprompt` real y consume ese evento una vez. Desaparece al instalar. Safari no ofrece ese evento: usar Compartir y Agregar a pantalla de inicio.
3. Revisar Application → Manifest, Service workers y Cache Storage. El manifiesto incluye los tres iconos y capturas reales de escritorio y móvil para la interfaz de instalación.
4. Activar Network → Offline y recargar. Aparece la franja amarilla y se muestran los datos visitados y guardados. El catálogo usa `NetworkFirst`, con espera máxima de cuatro segundos antes de intentar la caché. Las imágenes usan `CacheFirst`.
5. Al recuperar la red se oculta la franja. `navigator.onLine` indica conectividad del navegador; no garantiza que la API esté disponible.

El precache guarda HTML, JavaScript, CSS, logo, iconos y capturas de instalación. `navigateFallback` permite abrir directamente una ruta como `/clases/1` sin red. Solo se cachean consultas GET del catálogo y las imágenes; login, registro e inscripciones requieren conexión y no se guardan en estas cachés. Los lugares disponibles que se ven sin red pueden estar desactualizados. Un detalle no visitado todavía puede no tener datos guardados.

En un teléfono, la instalación requiere acceder por HTTPS. `http://localhost:4173` corresponde a esta PC; una dirección `http://192.168...` no sustituye el contexto seguro. Esta entrega no incluye un despliegue público de la aplicación.

## Compartir y vibrar

**Compartir** utiliza `navigator.share` si está disponible. Cancelar la hoja nativa no muestra un error ni copia el enlace. Si la función no existe o falla por otra causa, intenta copiar la URL con `navigator.clipboard.writeText`. Si tampoco puede copiar, muestra el enlace para copiarlo manualmente.

Después de que POST /inscripciones se confirma, se solicita `navigator.vibrate?.(80)`. Una PC no permite comprobar el motor de vibración: la prueba instrumentada confirmó la llamada de 80 ms después de la respuesta 201. Para la comprobación física, abrir la app en un Android compatible con HTTPS, entrar e inscribirse en un horario disponible. iPhone y otros dispositivos pueden no ofrecer esa API.

## Respuestas de la guía

### 1 Cuáles son los tres requisitos de una PWA y qué hace cada uno

Las tres piezas trabajadas son el **manifiesto**, el **service worker** y un **contexto seguro**. El manifiesto describe nombre, iconos, colores, ruta inicial y modo de apertura. El service worker intercepta peticiones y administra el precache y las respuestas guardadas para abrir sin conexión. HTTPS protege la comunicación y permite usar estas funciones; localhost es la excepción para pruebas locales. Los criterios para ofrecer la instalación dependen del navegador; aquí se verificó que Chrome no reporta errores de instalabilidad.

### 2 Qué archivos generó vite-plugin-pwa en dist y para qué sirven

- `manifest.webmanifest`: los metadatos de instalación definidos en VitePWA.
- `sw.js`: el service worker generado con Workbox y sus reglas de caché.
- `workbox-5b7feed3.js`: el código de Workbox que utiliza el worker; el sufijo depende de la compilación.
- `registerSW.js`: registra `/sw.js` al cargar la app.
- `index.html`: incorpora el enlace al manifiesto y el script de registro. Vite también genera los recursos compilados y copia los archivos públicos.

La compilación de entrega registró 22 entradas de precache. No se suben `dist` ni `node_modules` al repositorio.

### 3 Por qué las clases usan NetworkFirst y las imágenes CacheFirst

Las clases y sus cupos pueden cambiar. `NetworkFirst` intenta obtener una respuesta actual y utiliza la guardada si la red falla o se agota la espera con una copia disponible. `CacheFirst` reutiliza las imágenes ya descargadas porque cambian poco y así evita repetir descargas. Las respuestas de clase se conservan hasta un día y las imágenes hasta siete días, con límites de entradas. Las imágenes de otro origen pueden ser respuestas opacas, por eso su regla admite estados 0 y 200.

### 4 Qué diferencia hay entre una PWA y una aplicación híbrida

Una PWA se distribuye desde la web, usa las API que permite el navegador y puede instalarse sin empaquetar un ejecutable propio para cada plataforma. Una aplicación híbrida empaqueta la interfaz web dentro de un contenedor nativo y puede usar puentes o plugins para acceder a funciones del dispositivo. Ambas pueden reutilizar HTML, CSS y JavaScript; difieren en la distribución y en la integración con la plataforma.

### 5 Por qué en npm run dev no hay service worker

En esta configuración `devOptions.enabled` está desactivado. Durante el desarrollo una caché persistente puede servir recursos antiguos y dificultar ver los cambios del servidor de Vite. El plugin genera y registra el service worker al compilar; se comprueba la salida de producción con `npm run preview`. Es una decisión de esta configuración, no una imposibilidad de usar un worker durante el desarrollo.

## Evidencias y comprobaciones

La instalación en PC fue realizada por el alumno y se comprobó `display-mode: standalone` con el botón Instalar app ya oculto. Su captura de la ventana instalada se conserva sin modificaciones.

La carpeta [evidencias](evidencias) contiene las capturas del manifiesto, worker activo, cachés, botón Instalar app, app instalada, modo sin conexión y Compartir. También incluye el resultado de la inscripción y registros JSON de las comprobaciones.

Se probó el catálogo y un detalle con el navegador en Offline y ambos servidores detenidos: las ocho clases y sus ocho imágenes siguieron abriendo. Se comprobó también la recuperación al iniciar de nuevo los servidores. La alternativa de portapapeles se probó de forma controlada desactivando Web Share solo en la sesión de prueba; la URL se leyó del portapapeles real. La vibración física queda para un teléfono compatible.

`npm run build` terminó correctamente. `npm run lint` no reportó errores; conserva una advertencia de Fast Refresh en SesionContext del código base, que no afecta la compilación de producción.

Entrega pública: [Frontend-Web-Practicas/practica24](https://github.com/EmmanuelRiveros/Frontend-Web-Practicas/tree/main/practica24). El reporte PDF con portada ITSON se entrega por separado para subirlo a iVirtual.

## Referencias

- [VitePWA y registro del worker](https://vite-pwa-org.netlify.app/guide/register-service-worker)
- [Workbox y estrategias](https://developer.chrome.com/docs/workbox/modules/workbox-strategies)
- [React y hooks reutilizables](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- [Vibración](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)
