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

La cámara sigue el scroll hasta el logo y después viaja al planeta. Seleccionar o enfocar un producto destaca sus marcadores. La animación se pausa al ocultar la pestaña; la preferencia de movimiento reducido desactiva el bucle continuo.

El ascenso rodea la montaña entre bancos de nubes. `createClouds.ts` anima 16 nubes en móvil y 42 en escritorio con instancias y una textura WebP compartida. `createDistantRanges.ts` aporta profundidad con cordilleras de geometría reducida. En `createWorld.ts`, el cruce de nubes oculta el cambio de cámara y revela el horizonte del planeta antes de mostrar América, las órbitas y los productos. Sus materiales, textura y geometría se preparan antes del primer vuelo.

Las auroras, las ráfagas de nieve y los halos de la cima acompañan el acercamiento al logo. `createPlanetSurface.ts` comparte una esfera entre superficie, nubes en rotación y atmósfera; reutiliza el mapa y la textura de ruido para la iluminación y las luces nocturnas estilizadas. `createConnections.ts` dibuja rutas desde Nueva York hacia las regiones de los proyectos y anima sus pulsos en los shaders. El acercamiento al logo se ajusta al ancho de pantalla y los efectos respetan movimiento reducido.

## Carga y rendimiento

- El HTML muestra una vista previa WebP mientras se descarga el motor. El contenido y el menú no esperan a WebGL.
- `src/scene/terrain.worker.ts` calcula la geometría y las sombras fuera del hilo principal, transfiriendo sus buffers sin copiarlos. `loadTerrain.ts` utiliza tareas cortas si el navegador no permite workers.
- Los materiales se preparan por etapas. El logo usa iluminación Phong, sin generar un entorno de reflejos al arrancar. Las nubes reutilizan una textura pequeña.
- El cielo mantiene su resolución de pantalla; la geometría adapta su resolución dentro de límites. En móvil se limita la animación en reposo a 30 cuadros por segundo.
- La pérdida del contexto gráfico devuelve la vista previa y permite reconstruir la escena. Sin WebGL, el contenido y los productos siguen disponibles.
- Los workers, listeners, temporizadores y recursos gráficos se cancelan o liberan al desmontar. Las marcas `novagen-init-start` y `novagen-scene-ready` permiten revisar el arranque en Performance.

Los respaldos históricos se conservan en `.backups/` y no forman parte de la compilación.

## Publicación

`npm run build` genera `dist/`. La configuración de Vercel existente utiliza Vite. Para otro hosting, sube el contenido de `dist/` a la carpeta pública. No se necesitan variables de entorno.
