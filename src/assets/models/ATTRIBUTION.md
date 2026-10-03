# Liberty sculpture attribution

Statue of Liberty 3D Scan by GoMeasure3D (2019).
Source: https://zenodo.org/records/10307962
License: Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/
Source GLB MD5: 10635d07bf02d176bae177db634c3371

The source describes scanning a physical sculpture with a Metron E scanner. It does not establish that this is a scan of the full-size New York monument.

Modifications: merged meshes, simplified geometry, normalized scale and orientation, quantized positions and normals, gzip compression, new procedural copper/stone materials and scene lighting. Original model has no photographic texture maps.

The current sculpture retains 351,009 triangles from 1,035,539 source triangles. The preparation script limits simplification error to 0.001 to balance silhouette detail and rendering cost. Materials use procedural patina and masonry, with directional shadow mapping and a cached planar reflection pass for the water. The star-shaped terrace is an illustrative architectural addition.

The renderer starts with a 2.4-million-pixel desktop budget (1.1 million on mobile) and adjusts to delivered frame cadence, up to 8,294,400 pixels on desktop (4K UHD pixel budget). It supports up to 2× device pixel ratio, subject to device limits. The actual drawing-buffer dimensions are exposed as `data-resolution` on the canvas. Reflections are cached until the camera, geometry, resolution or product selection changes, and use a smaller buffer since water distorts them. DOM text and SVG logos remain resolution independent. This increases rendering detail; it does not turn the source geometry into photographic scans of Manhattan or the full-size monument.

Rebuild: download the source GLB from the record above, then run:
node scripts/prepare-liberty.mjs path/to/source.glb

The generated liberty-scan.bin.gz is bundled with the website; visitors do not contact Zenodo. Runtime decompresses it with DecompressionStream. The city geometry is described in the Lower Manhattan section below.

## Lower Manhattan building geometry

Source: NYC Office of Technology and Innovation, BUILDING, dataset 5zhs-2jue.
https://data.cityofnewyork.us/City-Government/BUILDING/5zhs-2jue
Metadata: https://github.com/CityOfNewYork/nyc-geo-metadata/blob/main/Metadata/Metadata_BuildingFootprints.md

The bundled snapshot contains 992 footprints with recorded roof heights, clipped to latitude 40.699–40.717 and longitude -74.022–-73.999. Footprints are triangulated and extruded to the published height_roof (feet converted to meters). A manifest records extraction date, counts and the six buildings used for portfolio highlighting.

This is an adapted building massing visualization, not textured photogrammetry: roof superstructures, facade photographs and building interiors are not provided by this dataset. Materials, lighting and the convex-hull land platform are illustrative. City geometry is uniformly scaled for the composition; the statue and its island are separately positioned, so this is not a georeferenced harbor reconstruction.

Rebuild: node scripts/download-manhattan.mjs, then node scripts/prepare-manhattan.mjs. The download command reads only the public municipal API and writes a local intermediate file under .local-checks.

Presentation update: footprint corners have small quadratic fillets capped at 0.018 scene units (36 cm at source scale). These are artistic edge treatments, not new survey data. Building locations and roof heights remain sourced from the municipal snapshot.

Rooftop equipment, antennae, facade mullions, recessed-window shading and interior blinds are illustrative. Equipment is only generated where footprint clearance allows it, excluding courtyards. These details are not part of the municipal survey.
