/**
 * Avatar.jsx — Student photo avatar with initials fallback.
 */
import React, { useState } from 'react'

const COLOR_MAP = [
  'bg-indigo-50 text-indigo-700 border-indigo-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-rose-50 text-rose-700 border-rose-200',
]

function getColor(name = '') {
  const code = name.charCodeAt(0) || 0
  return COLOR_MAP[code % COLOR_MAP.length]
}

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'
}

export default function Avatar({ name = '', photoUrl, size = 36, className = '' }) {
  const [imgError, setImgError] = useState(false)

  const px = size
  const fontSize = size < 32 ? 10 : size < 48 ? 12 : 16

  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={name}
        onError={() => setImgError(true)}
        className={`rounded flex-shrink-0 object-cover border border-slate-200 ${className}`}
        style={{ width: px, height: px }}
      />
    )
  }

  return (
    <div
      className={`rounded flex items-center justify-center flex-shrink-0 font-bold border ${getColor(name)} ${className}`}
      style={{ width: px, height: px, fontSize }}
    >
      {getInitials(name)}
    </div>
  )
}
