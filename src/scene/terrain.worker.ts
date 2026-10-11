import { buildTerrain } from './terrain'

self.onmessage = async (event: MessageEvent<boolean>) => {
  const data = await buildTerrain(event.data)
  self.postMessage(data, {
    transfer: [
      data.hf.buffer,
      data.pos.buffer,
      data.nor.buffer,
      data.aSh.buffer,
      data.aAo.buffer,
      data.idx.buffer,
    ],
  })
}
