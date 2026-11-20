/** Три человечка из пустого состояния «Моя команда»: бежевые головы, шалфейные плечи, передний — темнее */
export function TeamIllustration({ className }: { className?: string }) {
  return (
    <svg width="161" height="112" viewBox="0 0 161 112" aria-hidden="true" className={className}>
      <path d="M2 82c0-17 12-28 30-28s30 11 30 28v4H2Z" fill="#8fa596" />
      <path d="M99 82c0-17 12-28 30-28s30 11 30 28v4H99Z" fill="#8fa596" />
      <circle cx="40" cy="25" r="25" fill="#ecd3b8" />
      <circle cx="121" cy="25" r="25" fill="#ecd3b8" />
      <path d="M38 108c0-20 18-36 42-36s42 16 42 36v4H38Z" fill="#6f8e7b" />
      <circle cx="80.5" cy="45" r="25" fill="#f2dcc4" />
    </svg>
  )
}
