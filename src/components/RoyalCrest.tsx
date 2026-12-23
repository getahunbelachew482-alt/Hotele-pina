export function RoyalCrest({ className = 'h-16 w-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Side ornamental flourishes */}
      <path
        d="M52 56C38 56 29 48 26 39C31 45 39 48 51 47"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M58 72C40 76 23 70 15 62C25 65 37 64 49 60"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M128 56C142 56 151 48 154 39C149 45 141 48 129 47"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M122 72C140 76 157 70 165 62C155 65 143 64 131 60"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Regal crown */}
      <path
        d="M78 24L82 14L90 21L98 14L102 24H78Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.22"
        strokeLinejoin="round"
      />
      <circle cx="82" cy="12" r="1.5" fill="currentColor" />
      <circle cx="90" cy="10" r="1.7" fill="currentColor" />
      <circle cx="98" cy="12" r="1.5" fill="currentColor" />

      {/* Circular crest frame */}
      <circle
        cx="90"
        cy="54"
        r="24"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="90"
        cy="54"
        r="20.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />

      {/* Minimal chef toque */}
      <path
        d="M80 54C77 53 75 50 76 47C77 44 80 43 82 44C84 40 87 38 90 38C93 38 96 40 98 44C100 43 103 44 104 47C105 50 103 53 100 54V59H80V54Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="80" y1="56.5" x2="100" y2="56.5" stroke="currentColor" strokeWidth="1.2" />

      {/* Crossed fork & spoon subtle base */}
      <line
        x1="79"
        y1="69"
        x2="101"
        y2="62"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="101"
        y1="69"
        x2="79"
        y2="62"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Base scroll */}
      <path
        d="M42 84C59 77 74 79 90 86C106 79 121 77 138 84"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}
