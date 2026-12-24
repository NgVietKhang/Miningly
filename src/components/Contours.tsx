const rings = Array.from({ length: 23 }, (_, index) => 0.32 + index * 0.155)

export function Contours() {
  return (
    <svg
      viewBox="0 0 940 250"
      preserveAspectRatio="xMidYMid slice"
      className="contours"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="grid" width="88" height="88" patternUnits="userSpaceOnUse">
          <path stroke="#bbdfc4" strokeOpacity=".12" d="M0 44H88M44 0V88" />
          <path stroke="#bbdfc4" strokeOpacity=".5" d="M40 44H48M44 40V48" />
        </pattern>
      </defs>
      <rect width="940" height="250" fill="url(#grid)" />
      <g transform="translate(540 144) rotate(-12)">
        {rings.map((scale, index) => (
          <path
            key={index}
            d="M-164 4C-119-38-121-58-48-60S3-92 74-65 196-51 179-12 131 19 103 54 17 52-21 66-106 80-158 54-183 22-164 4Z"
            transform={`rotate(${index * 0.86}) scale(${scale} ${scale * 0.92})`}
            stroke={index === 6 ? '#ff9148' : '#a7dabb'}
            strokeWidth={index === 6 ? 2.5 : 1.3}
            strokeOpacity={index === 6 ? 1 : 0.56 - index * 0.021}
            fill="#99deb2"
            fillOpacity={index < 7 ? 0.035 : 0}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  )
}
