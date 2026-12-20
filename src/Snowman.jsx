import React from 'react'

// Vector version of TripMate's smiling snowman, sized for both pills and the chat header.
export function Snowman({ size = 26 }) {
  return (
    <svg aria-hidden="true" className="snowman" width={size} height={size} viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="23" fill="#f6fcff" stroke="#c8e1ef" />
      <path d="M5 24a22 22 0 0 0 40 11C33 44 11 43 5 24Z" fill="#deeff7" />
      <path
        className="eyes"
        d="M8 19q5-7 10 0m12 0q5-7 10 0"
        fill="none"
        stroke="#091721"
        strokeLinecap="round"
      />
      <path d="M24 21c-6-1-6 9 0 8l12-3q2-1 0-2Z" fill="#efa738" />
      <path d="M11 30q13 3 26 0c-5 12-21 12-26 0Z" fill="#091721" />
    </svg>
  )
}
