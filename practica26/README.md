# Práctica 26 — Mi credencial del gimnasio

Credencial de socio con Angular, Ionic y Capacitor: nombre, membresía y foto tomada con `Camera.takePhoto`. El servicio `Almacen` guarda y recupera el objeto completo con `Preferences`. La app funciona localmente, sin backend, y conserva la credencial al volver a abrirla.

La entrega sigue el PDF: carpeta `practica26` de **Frontend-Web-Practicas**. El README del ZIP menciona otro repositorio; se conserva la instrucción del PDF.

Instalador de entrega: [P26_00000240694.apk en Google Drive](https://drive.google.com/file/d/1VRFu8FgW13lFyxCH8QdiZt0T8yod0Njp/view?usp=drivesdk).

## Implementación

- `src/app/servicios/almacen.ts`: `cargar`, `guardar` y `borrar`; JSON bajo la llave `credencial` y un signal que se actualiza después de completar la escritura.
- `src/app/app.ts`: formulario reactivo, validación del nombre, captura frontal, carga inicial, guardado, borrado y avisos de error. Rechaza también nombres con menos de tres caracteres tras quitar espacios al inicio y al final.
- `src/app/app.html`: formulario y credencial con componentes Ionic, membresías Básica/Plus/Premium y vista previa de la foto.
- `src/main.ts`: registro de `pwa-elements` incluido en la base para usar la webcam.
- `capacitor.config.ts`: paquete `mx.itson.credencial`, nombre **Mi Credencial** y `webDir` en `dist/credencial/browser`.

La foto se conserva como data URL base64 dentro del JSON. Los ajustes nativos de captura son calidad 70 y tamaño objetivo de 480 × 480. En web la resolución depende de la webcam. Cancelar la cámara regresa al formulario sin error; una falla real se informa al usuario. Guardar no exige una foto, conforme al formulario base, pero la entrega sí incluye una fotografía.

## Ejecutar en el navegador

Se usó Node 24.22.3 y el package-lock.json adjunto.

```powershell
cd practica26
npm ci
npm start
```

Abrir la dirección que muestra Angular. Usar `localhost` en la computadora para la webcam, aceptar su permiso, pulsar **Tomar foto**, capturar y confirmar. Escribir el nombre y guardar. Recargar debe mostrar la misma credencial.

En DevTools → Application → Local Storage seleccionar el origen de la app y revisar `CapacitorStorage.credencial`. Es un JSON con `nombre`, `membresia` y `foto`. **Borrar credencial** elimina esa llave y devuelve el formulario.

## Generar e instalar el APK

Requisitos: Android Studio, SDK Android 36 y JDK 21. La plataforma generada utiliza Gradle 8.14.3 y descarga sus dependencias la primera vez.

```powershell
npm run build
npx cap add android
npx cap open android
```

`cap add android` se usa la primera vez. En Android Studio esperar la sincronización y seleccionar **Build → Generate App Bundles or APKs → Generate APKs**. Resultado:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

La misma tarea se puede ejecutar desde la terminal del proyecto Android:

```powershell
cd android
.\gradlew.bat assembleDebug --console=plain --max-workers=4
```

El APK debug sirve porque lleva la web compilada dentro del paquete. No necesita un servidor de desarrollo ni la API del gimnasio. Instalarlo en Android, abrir **Mi Credencial**, tomar una foto y guardar. Cerrar y abrir la app para comprobar la persistencia.

Después de cambiar Angular, desde practica26:

```powershell
npm run build
npx cap sync android
```

Volver a generar e instalar el APK. Instalar encima conserva los datos; desinstalar o borrar los datos de la app elimina la credencial.

## Preguntas de la guía

### 1. ¿Qué hace Ionic y qué hace Capacitor? ¿Por qué se necesitan los dos?

Ionic proporciona los componentes de la interfaz: ion-header, ion-input, ion-select, ion-card e ion-button. Angular controla el formulario y el estado. Capacitor crea el proyecto Android, aloja la web en un WebView y conecta TypeScript con plugins nativos como Camera y Preferences. En esta práctica se combinan la interfaz de Ionic y la integración de Capacitor. Son herramientas independientes: Ionic por sí solo no genera este APK ni ofrece el almacenamiento nativo, y Capacitor no diseña la pantalla.

### 2. ¿Qué hace Preferences.set en el navegador y en Android?

Guarda texto bajo una llave. Por eso guardar() convierte la credencial a JSON con JSON.stringify y cargar() la recupera con JSON.parse. En el navegador usa localStorage con el prefijo predeterminado CapacitorStorage.: la llave visible es **CapacitorStorage.credencial**. En Android utiliza SharedPreferences, dentro del almacenamiento privado de la app y con el grupo predeterminado CapacitorStorage. Los datos de navegador y teléfono son independientes; no se sincronizan. Preferences.remove({ key: 'credencial' }) elimina únicamente la credencial.

### 3. ¿En qué se diferencia de la app de React Native de la práctica 25?

La práctica 25 usa React Native: View, Text, Image y Pressable representan vistas nativas. Esta utiliza Angular, HTML, CSS y componentes web Ionic dentro de un WebView. Capacitor conecta ese contenido con las funciones del dispositivo. Ambas se instalan como APK, pero renderizan la interfaz de manera diferente. La práctica 25 consulta una API y usa GPS; esta guarda una credencial local y utiliza la cámara.

### 4. ¿Qué hay en android/app/src/main/assets/public y de dónde salió?

Es la copia de la web de producción que utiliza el WebView: index.html, JavaScript compilado, hojas de estilo y recursos públicos como avatar.svg y el favicon. Angular genera estos archivos con ng build en dist/credencial/browser; Capacitor los copia a android/app/src/main/assets/public. No es el TypeScript original ni un enlace al servidor de desarrollo. capacitor.config.json y el registro de plugins se generan junto a public, dentro de assets.

El AndroidManifest.xml del proyecto declara INTERNET. El plugin delega la captura a la cámara de Android. El manifiesto combinado también incluye entradas de bibliotecas y un permiso interno de firma de AndroidX; esto no equivale a pedir al usuario permisos adicionales de cámara, ubicación o almacenamiento.

### 5. ¿Por qué hay que ejecutar npx cap sync después de cambiar el código?

El APK no lee directamente src/. Primero ng build transforma los cambios en archivos web de producción. Después cap sync copia esa nueva web al proyecto nativo y actualiza la integración de los plugins. Por último se recompila el APK. Si se omite la compilación web o la sincronización, Android puede mostrar una versión anterior aunque el TypeScript ya haya cambiado.

## Evidencias y comprobaciones

La carpeta evidencias conserva las capturas técnicas y los registros de verificación. El reporte incorpora las capturas personales proporcionadas desde la webcam y el teléfono. Las fotos son datos guardados al utilizar la aplicación; no se incluyen en el APK.

En Chrome se comprobó el rechazo de nombres inválidos, el guardado con Preferences, la recuperación al recargar y el borrado. Una prueba adicional utiliza una **cámara simulada de Chrome**, identificada como tal, para verificar captura, persistencia de foto, membresía Premium y cancelación. Esa prueba no sustituye las evidencias de webcam y teléfono.

`assembleDebug` terminó con **BUILD SUCCESSFUL in 3m 43s**, 157 tareas ejecutadas. Se verificó la firma v2 del APK de 8 479 301 bytes y la coincidencia de los 23 archivos web entre dist, assets/public y el instalador. En el emulador se comprobó la escritura desde el formulario en SharedPreferences y la recuperación al cerrar y abrir la app. La actividad de cámara abrió, pero su vista permaneció negra en el emulador; las capturas del teléfono real proporcionadas para el reporte muestran la foto recibida en el formulario y la credencial guardada con membresía Básica.

La generación posterior desde **Android Studio** también terminó con **BUILD SUCCESSFUL in 15s** (143 tareas: 36 ejecutadas y 107 actualizadas). La captura y su registro están en `evidencias/06-android-studio.png` y `evidencias/android-studio-build.json`. Las capturas del teléfono incluidas en el reporte completan la cámara abierta, la app en el menú y la credencial guardada con fotografía.

Se excluyen de Git node_modules, dist, android, ios, .angular/cache, .env y los instaladores APK/AAB. Las carpetas generadas se reproducen con los comandos anteriores.

## Referencias

- [Ionic Angular](https://ionicframework.com/docs/angular/overview)
- [Capacitor Camera](https://capacitorjs.com/docs/apis/camera)
- [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences)
- [Flujo de trabajo de Capacitor](https://capacitorjs.com/docs/basics/workflow)

Código basado en el ZIP de la práctica 26 proporcionado para la clase.
