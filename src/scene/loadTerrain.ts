import type { TerrainData } from './terrain'

export async function loadTerrain(
  mobile: boolean,
  signal: AbortSignal,
): Promise<TerrainData> {
  signal.throwIfAborted()
  try {
    return await new Promise<TerrainData>((resolve, reject) => {
      const worker = new Worker(
        new URL('./terrain.worker.ts', import.meta.url),
        { type: 'module' },
      )
      const clean = () => {
        worker.terminate()
        signal.removeEventListener('abort', abort)
      }
      const abort = () => {
        clean()
        reject(signal.reason)
      }
      signal.addEventListener('abort', abort, { once: true })
      worker.onmessage = (event: MessageEvent<TerrainData>) => {
        clean()
        resolve(event.data)
      }
      worker.onerror = (event) => {
        event.preventDefault()
        clean()
        reject(new Error('Terrain worker unavailable'))
      }
      worker.postMessage(mobile)
    })
  } catch (error) {
    if (signal.aborted) throw error
    // Restricted browsers still get the scene, using small, interruptible batches.
    const { buildTerrain } = await import('./terrain')
    return buildTerrain(mobile, async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
      signal.throwIfAborted()
    })
  }
}
