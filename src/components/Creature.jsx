const FACES = {
  happy: {
    eyes: <path d="M42 62 Q47 54 52 62 M78 62 Q83 54 88 62" />,
    mouth: <path d="M50 78 Q65 92 80 78" />,
    cheeks: true,
  },
  calm: {
    eyes: <path d="M42 62 Q47 60 52 62 M78 62 Q83 60 88 62" />,
    mouth: <path d="M55 80 Q65 85 75 80" />,
    cheeks: false,
  },
  sleepy: {
    eyes: <path d="M40 62 L54 62 M76 62 L90 62" />,
    mouth: <ellipse cx="65" cy="80" rx="4" ry="3" />,
    cheeks: false,
    zzz: true,
  },
  comforting: {
    eyes: <path d="M42 63 Q47 58 52 63 M78 63 Q83 58 88 63" />,
    mouth: <path d="M57 80 Q65 83 73 80" />,
    cheeks: false,
  },
  playful: {
    eyes: <path d="M42 58 L52 66 M52 58 L42 66 M78 62 Q83 54 88 62" />,
    mouth: <path d="M48 76 Q65 96 82 76" />,
    cheeks: true,
  },
}

export default function Creature({ state = 'calm', bump = 0 }) {
  const face = FACES[state] ?? FACES.calm

  return (
    <div className={`creature state-${state}`} key={bump} aria-hidden="true">
      {face.zzz && (
        <div className="zzz">
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
      )}
      <svg viewBox="0 0 130 120" className="creature-svg">
        <ellipse className="creature-ear" cx="30" cy="28" rx="14" ry="16" />
        <ellipse className="creature-ear" cx="100" cy="28" rx="14" ry="16" />
        <ellipse className="creature-body" cx="65" cy="65" rx="55" ry="48" />
        {face.cheeks && (
          <>
            <circle className="creature-cheek" cx="38" cy="74" r="7" />
            <circle className="creature-cheek" cx="92" cy="74" r="7" />
          </>
        )}
        <g className="creature-face">
          {face.eyes}
          {face.mouth}
        </g>
      </svg>
    </div>
  )
}
