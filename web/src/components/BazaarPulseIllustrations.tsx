import React from 'react'

export const CharacterAvatar: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-6 h-6',
}) => {
  const n = name.toLowerCase()
  const accent =
    n.includes('mira')
      ? '#0EA5E9'
      : n.includes('arjun')
        ? '#10B981'
        : n.includes('tara')
          ? '#F59E0B'
          : n.includes('dev')
            ? '#8B5CF6'
            : '#EC4899'

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="15" fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="1.5" />
      {n.includes('pixel') ? (
        <>
          <rect x="11" y="9" width="10" height="8" rx="2" stroke={accent} strokeWidth="1.8" />
          <circle cx="14" cy="13" r="1" fill={accent} />
          <circle cx="18" cy="13" r="1" fill={accent} />
          <path d="M16 17v7M11 21h10M13 27l3-3 3 3" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="16" cy="11" r="4" stroke={accent} strokeWidth="1.8" />
          <path d="M16 15v8M11 19h10M12.5 27l3.5-4 3.5 4" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
