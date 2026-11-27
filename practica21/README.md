# Práctica 21 · Rutas, formulario y API del gimnasio

El panel usa el código completo de clase y conserva el tablero de la práctica 20. El router cambia entre Clases, Horarios y Miembros. Nueva clase valida un formulario reactivo y muestra el objeto preparado. El catálogo consulta la API con httpResource y carga las imágenes desde el backend.

## Ejecutar

Requisitos del frontend: Node 22.22.3 o posterior compatible con Angular CLI 22, o Node 24.15 en adelante de la serie 24. Durante la verificación se usó el runtime de Node incluido en Codex. Se utiliza MySQL 8 para el backend.

1. Extraer `recursos/gimnasio-backend.zip` en una carpeta independiente.
2. En ese backend, copiar `.env.ejemplo` a `.env` y configurar `DATABASE_URL` para una base exclusiva `gimnasio_practica21`, además de un secreto JWT local. Crear la base en MySQL con utf8mb4. Después ejecutar:

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run build
npm run start:prod
```

El seeder reinicia la base de demostración y carga ocho clases y dieciséis horarios. Debe apuntar a la base exclusiva del ejercicio.

3. En `practica21`, ejecutar:

```sh
npm ci
npm start
```

Abrir [localhost:4200](http://localhost:4200). La constante `src/app/config.ts` apunta a `http://localhost:3000`. La API adjunta autoriza el origen localhost:4200 y sirve `/img/clase-01.jpg` y las demás imágenes. Para compilar el frontend, ejecutar `npm run build`.

En Windows, si el Node instalado en el sistema es anterior al requisito y Codex tiene su runtime disponible, se puede ejecutar el CLI con:

```powershell
& "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe" node_modules/@angular/cli/bin/ng.js serve
```

## Rutas

| Dirección | Resultado |
| --- | --- |
| / | Redirige a /clases |
| /clases | Catálogo, filtro, resumen y panel lateral |
| /clases/nueva | Formulario reactivo de nueva clase |
| /horarios | Página de prueba de Horarios |
| /miembros | Página de prueba de Miembros |
| Cualquier otra | Redirige a /clases mediante el comodín final |

## Respuestas de la guía

### Equivalencias con React Router

`router-outlet` corresponde a `Outlet`. `routerLink` corresponde a `Link`. `routerLinkActive` aplica las clases CSS del enlace activo, como el estado `isActive` que expone `NavLink`. En el panel se usa `ariaCurrentWhenActive="page"` para identificar la ubicación actual.

### Orden del comodín y coincidencia completa

El router prueba las rutas en orden. `**` captura las direcciones que no reconocieron las rutas anteriores y se coloca al final. La cadena vacía es prefijo de cualquier ruta. `pathMatch: 'full'` exige que toda la dirección esté vacía antes de aplicar la redirección inicial, para que no se intente redirigir desde cada página.

### Valor de un campo en el formulario reactivo

El valor vive en el `FormControl` creado por `FormBuilder`, dentro del `FormGroup`. El control administra valor, validación, estado touched y errores. `formControlName` lo conecta con el campo del HTML. En un formulario controlado de React se suele mantener ese valor con `useState` y escribir el `onChange`. Aquí `getRawValue()` recupera el objeto tipado completo.

### Retorno del validador propio

`multiploDe(5)` devuelve un `ValidatorFn`. Para un valor válido regresa `null`. Para un valor inválido regresa `{ multiploDe: { n: 5, valor } }`. `hasError('multiploDe')` revisa la existencia de esa clave. El valor vacío lo maneja `Validators.required`. Con 47 minutos aparece el mensaje de bloques de cinco y con 45 desaparece.

Los mensajes se muestran cuando el campo está touched. Pulsar Guardar con errores ejecuta `markAllAsTouched()`. Nombre admite hasta 80 caracteres y descripción hasta 255. La duración mínima es 10 minutos y también debe ser múltiplo de cinco.

### Cambio en el servicio del catálogo

En la práctica 20, el catálogo tenía un signal con datos locales. Ahora usa `httpResource<Sobre<Clase[]>>` contra GET /clases. Un computed extrae `data` y mantiene las propiedades públicas `visibles`, `minutosTotales`, `categoria` y `seleccionada`. El filtro y la tarjeta conservan sus contratos porque siguen leyendo esas propiedades y emitiendo el mismo evento de selección.

El servicio expone además `cargando`, `error` y `reintentar`. Al fallar la consulta, solo se lee el valor si el recurso tiene datos válidos. Las páginas muestran un estado de espera, un mensaje de error y un botón para recargar. El proyecto no conserva una carpeta de datos locales ni copias locales de las imágenes del catálogo.

### Por qué el catálogo se lee sin iniciar sesión

El controlador del backend marca GET /clases y su detalle con `@Publico()`. El guard de autenticación permite esas consultas sin Bearer. La verificación revisa que GET /clases sea 200 y que no lleve Authorization. La creación del ejercicio 2 solo prepara y muestra el objeto en pantalla. Guardar no envía POST, PATCH ni DELETE.

## Evidencias y alcance

La [carpeta de evidencias](evidencias) incluye Horarios con su enlace activo, el formulario inválido, la duración 47, el objeto válido y Network con GET /clases. También se registra la carga, el error de una API realmente detenida y la recuperación con Reintentar.

Horarios y Miembros son las páginas de prueba pedidas por el ejercicio 1. Se conserva el alcance de los tres ejercicios de esta guía aunque su encabezado mencione eliminar. El panel permite leer el catálogo y preparar la nueva clase.

Repositorio público de entrega: [Frontend-Web-Practicas/practica21](https://github.com/EmmanuelRiveros/Frontend-Web-Practicas/tree/main/practica21). El reporte Word y PDF se entregan por separado con la portada del alumno.

Documentación oficial consultada mediante Context7: [Router](https://angular.dev/guide/routing/define-routes), [formularios reactivos](https://angular.dev/guide/forms/reactive-forms), [validación](https://angular.dev/guide/forms/form-validation) y [httpResource](https://angular.dev/guide/http/http-resource).
