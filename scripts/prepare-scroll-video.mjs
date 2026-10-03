import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'

// Usage: node scripts/prepare-scroll-video.mjs [path/to/ffmpeg]
const ffmpeg = process.argv[2] || 'ffmpeg'
const source = 'ne/estatua.mp4'
const output = 'src/assets/video'
mkdirSync(output, { recursive: true })
for (const [name, width, quality] of [
  ['estatua.mp4', 1280, 23],
  ['estatua-mobile.mp4', 768, 25],
]) {
  execFileSync(
    ffmpeg,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      source,
      '-an',
      '-vf',
      `scale=${width}:-2`,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      String(quality),
      '-pix_fmt',
      'yuv420p',
      '-g',
      '4',
      '-keyint_min',
      '4',
      '-sc_threshold',
      '0',
      '-bf',
      '0',
      '-movflags',
      '+faststart',
      '-y',
      `${output}/${name}`,
    ],
    { windowsHide: true, stdio: 'inherit' },
  )
  console.log(name, statSync(`${output}/${name}`).size)
}
execFileSync(
  ffmpeg,
  [
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    source,
    '-frames:v',
    '1',
    '-q:v',
    '75',
    '-y',
    `${output}/estatua-poster.webp`,
  ],
  { windowsHide: true, stdio: 'inherit' },
)
