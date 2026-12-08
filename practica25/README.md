# Práctica 25 El gimnasio de bolsillo

Aplicación de React Native con Expo que consulta el catálogo del Gimnasio Titanes, permite abrir y cerrar la descripción de cada clase, actualiza la lista al jalar hacia abajo y calcula la distancia en línea recta al gimnasio con el GPS. El catálogo funciona aunque se niegue el permiso de ubicación.

Se trabajó sobre el código base proporcionado para la práctica 25. La entrega se coloca en `Frontend-Web-Practicas/practica25`, como indica el PDF; el README original de clase menciona otro repositorio, pero se sigue el destino de la guía de entrega.

## Preparación

Requisitos: Node compatible con Expo SDK 58, Android Studio y su SDK, JDK 21 utilizado en la compilación, backend del gimnasio en el puerto 3000 y Expo Go compatible para la prueba de desarrollo. Las versiones del código base son Expo 58, React Native 0.88 y React 19.3.

```sh
npm ci
```

Copiar `.env.ejemplo` a `.env` y cambiar `EXPO_PUBLIC_API_URL` por la dirección IPv4 de la computadora que ejecuta el backend. El teléfono debe estar en la misma red. Antes de abrir la app, comprobar desde el navegador del teléfono que `http://TU-IP:3000/clases` responde.

```sh
npm start
```

Abrir el enlace o escanear el QR con Expo Go. Para comprobar los tipos:

```sh
npm run typecheck
```

El backend se reutiliza de las prácticas anteriores; el ZIP reproducible está en [practica24/recursos](../practica24/recursos). Debe escuchar en `0.0.0.0` para aceptar al teléfono. La dirección configurada también se usa para las imágenes.

## Funcionamiento

- `TarjetaClase.tsx` usa `Pressable`, `Image`, `View` y `Text`. Al tocar una tarjeta se solicita una respuesta háptica y se muestra u oculta su descripción. Solo una tarjeta queda abierta. Si la respuesta háptica no está disponible, el toque sigue funcionando.
- `FlatList` recibe las clases, claves por ID, `extraData` para la tarjeta abierta, `refreshing` y `onRefresh`. La lista se conserva mientras se actualiza para que el gesto de recarga use el indicador nativo. Hay estados de carga inicial, error con Reintentar y lista vacía.
- `useDistancia` primero solicita permiso de ubicación en primer plano. Solo después de recibirlo consulta `getCurrentPositionAsync` con precisión Balanced. La fórmula de haversine devuelve kilómetros respecto al punto aproximado indicado por la guía para ITSON Náinari.
- El encabezado distingue Buscando tu ubicación, Sin permiso de ubicación, GPS no disponible y Estás a X km del gimnasio. Al desmontarse el componente se evita actualizar su estado con una operación pendiente.

La distancia es en línea recta y no representa una ruta por calles. La app no envía ni guarda las coordenadas del dispositivo en el backend.

## Generar Android y el APK release

La carpeta debe estar en una ruta corta al compilar en Windows. El plugin local `withShortCmakePaths` limita el tamaño de los nombres de objetos de CMake en Windows y conserva ese ajuste al repetir prebuild, sin cambiar ajustes globales del sistema. El código fuente se entrega aquí; `android` se genera localmente y se mantiene fuera de Git.

```sh
npm run prebuild:android
cd android
.\gradlew.bat assembleRelease
```

El APK se genera en `android/app/build/outputs/apk/release/app-release.apk`. La variante release incluye el JavaScript dentro del APK, por lo que no necesita Expo Go ni Metro para abrir. El catálogo sí necesita que el backend esté encendido y accesible. La firma de demostración corresponde a la configuración generada por Expo; esta entrega no es una publicación en Play Store.

La URL de `.env` queda incorporada al APK. Si cambia la IP de la computadora o la red, actualizarla y generar de nuevo el APK. No se publican `node_modules`, `android`, `.env`, archivos de firma ni el APK dentro de este repositorio.

## Respuestas de la guía

### 1 En qué se diferencia React Native de una página web dentro de una app

React Native utiliza React para describir vistas nativas del sistema, como `View`, `Text`, `Image` y `Pressable`; la interfaz no se dibuja como HTML dentro de un WebView. Una página web dentro de una app se ejecuta en un contenedor web con DOM y CSS. Se mantienen los conceptos de componentes, propiedades, hooks y estado, pero cambian la forma de dibujar la pantalla y el acceso a funciones nativas.

### 2 Qué archivos de React se reutilizaron sin cambios y por qué

Se conservaron exactamente `src/tipos.ts`, `src/servicios/gimnasio.ts` y `src/hooks/useClases.ts` del código base. Se compararon sus bytes con el ZIP proporcionado. Los tipos, las consultas a la API y el estado de carga no dependen de etiquetas HTML ni del DOM, por lo que se pueden usar con las vistas nativas. `api.ts` adapta la variable de entorno a `EXPO_PUBLIC_API_URL` y normaliza la barra final; la interfaz sí se escribió con componentes de React Native.

### 3 Por qué localhost no sirve desde el celular

`localhost` identifica al propio dispositivo que realiza la petición. En Android apunta al teléfono, no a la computadora donde corre la API. Por eso `.env` utiliza la IP de la computadora en la red local y ambos equipos deben poder comunicarse. El emulador también tiene su propia red; no se debe confundir su localhost con el de Windows.

### 4 Qué agregó prebuild al AndroidManifest y de dónde lo sacó

Expo genera el proyecto Android a partir de `app.json`, los plugins y los módulos instalados. El plugin `expo-location` declara `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`; `expo-haptics` declara `VIBRATE`; el proyecto necesita `INTERNET` para consultar la API. `expo-build-properties` coloca `usesCleartextTraffic="true"` para permitir la API HTTP local. El manifiesto contiene también los metadatos y declaraciones de la plantilla y los módulos.

`MainActivity.kt` inicia la actividad de React Native en el paquete `mx.itson.titanes`, tomado de `android.package`. `gradlew.bat` permite ejecutar la compilación de Gradle. Una copia documental del manifiesto generado está en `evidencias/AndroidManifest.generado.xml`, sin subir la carpeta nativa completa.

### 5 Qué ocurre si se niega la ubicación y por qué es importante

El hook cambia al estado `sin-permiso`, el encabezado muestra «Sin permiso de ubicación» y no intenta leer la posición. El catálogo continúa funcionando porque su consulta no depende del GPS. La persona puede usar la parte principal de la aplicación sin entregar una ubicación que no desea compartir. Si el permiso se acepta pero el GPS falla, se muestra «GPS no disponible».

## Entrega y evidencias

Repositorio: [Frontend-Web-Practicas/practica25](https://github.com/EmmanuelRiveros/Frontend-Web-Practicas/tree/main/practica25).

APK release: [P25_00000240694.apk en Drive](https://drive.google.com/file/d/15XXuAUgMP4YEqHdy-idPXOyTyxwaT-fJ/view?usp=drivesdk). La subida fue confirmada y el archivo mide 69 182 973 bytes. Se verificó en Drive que cualquier persona con el enlace tiene acceso de lectura.

Se generó con `assembleRelease`: BUILD SUCCESSFUL. Incluye JavaScript compilado y las arquitecturas arm64-v8a, armeabi-v7a, x86 y x86_64. Se verificó su firma con apksigner y se instaló correctamente en Android. El alumno aportó una captura del teléfono con el catálogo y la distancia calculada. Las evidencias diferenciadas como emulador corresponden a pruebas en un dispositivo Android virtual.

El reporte PDF con portada ITSON reúne los enlaces, las respuestas y las capturas. No se publica el APK en Git.

## Referencias

- [Componentes de React Native](https://reactnative.dev/docs/components-and-apis)
- [FlatList](https://reactnative.dev/docs/flatlist)
- [Ubicación con Expo](https://docs.expo.dev/versions/latest/sdk/location/)
- [Generación nativa con Expo](https://docs.expo.dev/workflow/prebuild/)
- [Compilación APK](https://docs.expo.dev/build-reference/apk/)
