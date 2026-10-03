# NovaGen Forward

Sitio web de NovaGen Forward desarrollado con React, TypeScript y Vite. El fondo usa un video vinculado al desplazamiento, con navegaci?n adaptable y soporte de movimiento reducido.

## Desarrollo

Con Node.js y npm instalados:

```sh
npm ci
npm run dev
```

## Validación y compilación

```sh
npm run lint
npm run build
npm run preview
```

En PowerShell, si la política de scripts bloquea `npm`, utiliza `npm.cmd`.

## Publicación

### Vercel

Importa `CesarReyes2023/novagen-forward` desde tu cuenta de Vercel, autorizando el acceso al repositorio privado. La raíz del proyecto es `./`. `vercel.json` configura Vite, la instalación con `npm ci`, la compilación con `npm run build` y la salida `dist`. Esta web no requiere variables de entorno.

Al conectar el repositorio, los cambios publicados en `main` podrán generar despliegues automáticos. El código puede seguir privado mientras la web se comparte mediante la URL asignada por Vercel.

### Hosting con WinSCP

Sube el contenido generado de `dist/` (`index.html` y `assets/`) a la carpeta pública del hosting. Las rutas relativas permiten servir la web en la raíz o en una subcarpeta. El servidor no necesita Node.js para servir el resultado.

Consulta [ENTREGA.md](ENTREGA.md) para las instrucciones de WinSCP y del respaldo local.

## Archivos del repositorio

Se versionan el código, los recursos gráficos, la configuración y `package-lock.json` para reconstruir las dependencias.

No se suben `node_modules`, `dist`, `.local-checks`, `.backups`, archivos ZIP, variables de entorno ni credenciales. Los respaldos indicados en `ENTREGA.md` permanecen exclusivamente en la computadora donde se crearon.

## Video vinculado al scroll

El original est? en `ne/estatua.mp4`. `ScrollVideo` mantiene el video pausado y ajusta su posici?n al desplazamiento del contenido principal. Al subir retrocede; al detenerse queda quieto. Con movimiento reducido permanece en el primer fotograma.

Los m?viles y dispositivos t?ctiles descargan ?nicamente la variante de 768 p?xeles (aproximadamente 1 MB); escritorio usa 1280 p?xeles. Un poster WebP de 55 KB muestra la escena durante la carga. Los MP4 incluyen el ?ndice al inicio y fotogramas clave cada cuatro cuadros para facilitar los saltos. Los modelos WebGL anteriores ya no forman parte de la compilaci?n ni se descargan.

Para regenerar las variantes con FFmpeg instalado: `node scripts/prepare-scroll-video.mjs [ruta/al/ffmpeg]`. El hosting debe admitir solicitudes HTTP Range para que el navegador pueda acceder a los fotogramas; Vercel lo admite para los archivos est?ticos.
