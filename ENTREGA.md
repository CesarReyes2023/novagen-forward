# NovaGen Forward

## Ver los cambios

En la terminal del proyecto:

```powershell
npm.cmd run dev
```

Para revisar exactamente la versión de publicación:

```powershell
npm.cmd run build
npm.cmd run preview
```

Abre la dirección que muestre la terminal.

## Subir con WinSCP

La carpeta `dist` contiene la web compilada. Sube **su contenido** (`index.html` y `assets/`) a la carpeta pública configurada en el servidor. También puedes extraer `novagen-web-lista.zip`, que contiene esos mismos archivos.

Las rutas son relativas: funciona en la raíz (`http://IP/`) o en una subcarpeta (`http://IP/novagen/`). El servidor debe tener Apache, Nginx o IIS configurado para servir esa carpeta. No necesita Node.js para mostrar esta web. Guarda cualquier sitio existente antes de reemplazarlo.

Sube primero `assets/` y al final `index.html`. Cada vez que cambies el código, vuelve a ejecutar `npm.cmd run build` y sube la nueva salida. El ZIP es una instantánea de esta entrega; no se actualiza automáticamente al compilar.

## Volver a la versión anterior

El respaldo anterior a esta ronda de mejoras está en:

`.backups/novagen-antes-mejoras-20260927-105639.zip`

Incluye el código, imágenes, configuración, archivos de dependencias y la compilación que existía entonces. Los 21 archivos de `src` se verificaron mediante SHA-256 contra el respaldo antes de empezar. No incluye `node_modules`: se reconstruye con el archivo `package-lock.json`.

Para comparar o recuperar sin perder esta versión, extrae el respaldo en **una carpeta nueva**, abre esa carpeta en VS Code y ejecuta:

```powershell
npm.cmd ci
npm.cmd run dev
```

Si eliges publicar la versión anterior, ejecuta `npm.cmd run build` en esa carpeta para generar una compilación coherente con su código.
