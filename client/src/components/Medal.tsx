const medals = [
  { light: '#fff6af', mid: '#ffbd29', dark: '#a9571a', digit: 'M9 7h3v6h2v1H8v-1h2V9H8V8h1Z' },
  { light: '#ffffff', mid: '#cbd6f5', dark: '#62678f', digit: 'M8 7h6v4h-4v1h4v2H8v-4h4V9H8Z' },
  { light: '#ffe4ae', mid: '#f29655', dark: '#8b422e', digit: 'M8 7h6v7H8v-2h4v-1H9v-1h3V9H8Z' },
]

export default function Medal({ rank }: { rank: number }) {
  const medal = medals[rank - 1]
  if (!medal) return rank

  return (
    <svg className="mx-auto w-7 sm:w-10" viewBox="0 0 22 26" shapeRendering="crispEdges" role="img" aria-label={`Rank ${rank}`}>
      <path fill="#a3304e" d="M6 14h10v4h1v3h1v5h-2v-1h-2v-1h-2v-5h-2v5H8v1H6v1H4v-5h1v-3h1Z" />
      <path fill="#fc5a63" d="M6 17h3v4H8v2H5v-2h1Zm7 0h2v2h1v4h-2v-2h-1Z" />
      <path fill={medal.dark} d="M7 1h8v2h3v2h2v3h1v6h-2v3h-2v2h-3v1H8v-1H5v-2H3v-3H1V8h1V5h2V3h3Z" />
      <path fill={medal.mid} d="M7 1h8v2h3v2h2v9h-2v2h-3v2H7v-2H4v-2H2V6h2V3h3Z" />
      <path fill={medal.light} d="M7 1h8v2H7v2H5v2H4v5H2V6h2V3h3ZM16 14h2v1h-2v1h-3v-1h3Z" />
      <path fill={medal.dark} d={medal.digit} />
    </svg>
  )
}
