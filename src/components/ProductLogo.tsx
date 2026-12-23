import { useId } from 'react'

// Keep the original artwork. These SVG display filters make its paper background
// transparent and lift dark lettering for this site's dark surface.
const bounds: Record<string, string> = {
  'observatorio-ciudadano': '7 16 321 275',
  gobdata: '35 30 520 548',
  clarifii: '30 32 335 96',
  scammyai: '8 20 465 95',
  'taxconnect-ghana': '85 120 440 140',
}
const dimensions: Record<string, [number, number]> = {
  'observatorio-ciudadano': [340, 305],
  gobdata: [600, 600],
  clarifii: [400, 160],
  scammyai: [520, 150],
  'taxconnect-ghana': [600, 400],
}

export default function ProductLogo({
  id,
  src,
}: {
  id: string
  src: string | null
}) {
  const filterId = `product-logo-${useId().replace(/:/g, '')}`
  if (src === null) {
    return (
      <svg
        className="product__artwork"
        viewBox="0 0 600 110"
        aria-hidden="true"
        focusable="false"
      >
        <text x="10" y="78" fill="#C6FF3D" fontWeight="700" fontSize="68">
          » Forward AI
        </text>
      </svg>
    )
  }
  const observatorio = id === 'observatorio-ciudadano'
  const [width, height] = dimensions[id]
  const [x, y, cropWidth, cropHeight] = bounds[id].split(' ').map(Number)

  return (
    <svg
      className="product__artwork"
      viewBox={bounds[id]}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={`${filterId}-clip`}>
          <rect x={x} y={y} width={cropWidth} height={cropHeight} />
        </clipPath>
        <filter
          id={filterId}
          colorInterpolationFilters="sRGB"
          x="0"
          y="0"
          width="100%"
          height="100%"
        >
          {observatorio ? (
            <>
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.2 0 0 0 -0.15" />
            </>
          ) : (
            <>
              <feColorMatrix
                in="SourceGraphic"
                values="0 0 0 0 0.94  0 0 0 0 0.96  0 0 0 0 0.98  -0.234 -0.787 -0.079 0 1.06"
                result="cutout"
              />
              <feColorMatrix
                in="SourceGraphic"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -5 5 0 0 -0.2"
                result="lightLettering"
              />
              <feComposite
                in="lightLettering"
                in2="cutout"
                operator="in"
                result="lettering"
              />
              <feMerge>
                <feMergeNode in="cutout" />
                <feMergeNode in="lettering" />
              </feMerge>
            </>
          )}
        </filter>
      </defs>
      <image
        clipPath={`url(#${filterId}-clip)`}
        href={src}
        width={width}
        height={height}
        filter={`url(#${filterId})`}
      />
    </svg>
  )
}
