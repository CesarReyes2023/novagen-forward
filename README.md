# NovaGen Forward

Web de NovaGen Forward en React, TypeScript y Vite, basada en el diseño HTML de la montaña proporcionado como referencia.

## Desarrollo

```sh
npm ci
npm run dev
```

En PowerShell utiliza `npm.cmd` si la política de ejecución bloquea `npm`.

## Validación

```sh
npm run lint
npm run build
npm run preview
```

## Diseño y estructura

- `src/App.tsx`: contenido, secciones y acordeón de productos con estado React.
- `src/data/portfolio.ts`: categorías, productos, públicos y contacto.
- `src/styles/mountain.css`: diseño adaptable, paneles translúcidos y tipografía Jost local.
- `src/components/MountainScene.tsx`: integración de la escena con el ciclo de vida de React.
- `src/scene/createMountain.ts`: montaña procedural, lago, nieve, logotipo y marcadores con Three.js. Conserva la versión 0.128 del motor usada por la referencia para mantener sus materiales y shaders.

La cámara sigue el scroll. Seleccionar o enfocar un producto destaca su marcador. La animación se pausa al ocultar la pestaña; la preferencia de movimiento reducido desactiva el bucle continuo. Sin WebGL, permanecen visibles el contenido y un fondo degradado. La escena se carga por separado del contenido, y libera sus recursos al desmontarse.

El proyecto activo contiene ?nicamente la versi?n de la monta?a. Los respaldos hist?ricos se conservan en `.backups/` y no forman parte de la compilaci?n.

## Publicación

`npm run build` genera `dist/`. La configuración de Vercel existente utiliza Vite. Para otro hosting, sube el contenido de `dist/` a la carpeta pública. No se necesitan variables de entorno.
