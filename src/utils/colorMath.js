function clampByte(value) {
  return Math.min(255, Math.max(0, Math.round(value)))
}

function clampRange(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function normalizeHex(input) {
  if (typeof input !== 'string') {
    return null
  }
  const cleaned = input.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
    return `#${expanded.toUpperCase()}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`
  }
  return null
}

export function hexToRgb(input) {
  const normalized = normalizeHex(input)
  if (!normalized) {
    return null
  }
  const value = normalized.slice(1)
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

export function rgbToHex({ r, g, b }) {
  const toHex = (channel) =>
    clampByte(channel).toString(16).padStart(2, '0').toUpperCase()
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function rgbToHsl({ r, g, b }) {
  const rn = clampByte(r) / 255
  const gn = clampByte(g) / 255
  const bn = clampByte(b) / 255

  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  const lightness = (max + min) / 2

  let hue = 0
  let saturation = 0

  if (delta !== 0) {
    saturation =
      lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

    if (max === rn) {
      hue = (gn - bn) / delta + (gn < bn ? 6 : 0)
    } else if (max === gn) {
      hue = (bn - rn) / delta + 2
    } else {
      hue = (rn - gn) / delta + 4
    }
    hue /= 6
  }

  return {
    h: Math.round(hue * 360) % 360,
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  }
}

export function hslToRgb({ h, s, l }) {
  const hue = ((Number(h) % 360) + 360) % 360
  const sat = clampRange(Number(s), 0, 100) / 100
  const light = clampRange(Number(l), 0, 100) / 100

  if (sat === 0) {
    const gray = clampByte(light * 255)
    return { r: gray, g: gray, b: gray }
  }

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat
  const p = 2 * light - q

  const hueToChannel = (t) => {
    let wrapped = t
    if (wrapped < 0) {
      wrapped += 1
    }
    if (wrapped > 1) {
      wrapped -= 1
    }
    if (wrapped < 1 / 6) {
      return p + (q - p) * 6 * wrapped
    }
    if (wrapped < 1 / 2) {
      return q
    }
    if (wrapped < 2 / 3) {
      return p + (q - p) * (2 / 3 - wrapped) * 6
    }
    return p
  }

  const hNorm = hue / 360
  return {
    r: clampByte(hueToChannel(hNorm + 1 / 3) * 255),
    g: clampByte(hueToChannel(hNorm) * 255),
    b: clampByte(hueToChannel(hNorm - 1 / 3) * 255),
  }
}

export function parseRgbString(input) {
  if (typeof input !== 'string') {
    return null
  }
  const match = input
    .trim()
    .match(/^(?:rgb\s*\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i)

  if (!match) {
    return null
  }

  const r = Number(match[1])
  const g = Number(match[2])
  const b = Number(match[3])

  if (r > 255 || g > 255 || b > 255) {
    return null
  }

  return { r, g, b }
}

export function parseHslString(input) {
  if (typeof input !== 'string') {
    return null
  }
  const match = input
    .trim()
    .match(
      /^(?:hsl\s*\(\s*)?(-?\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)?$/i,
    )

  if (!match) {
    return null
  }

  const h = Number(match[1])
  const s = Number(match[2])
  const l = Number(match[3])

  if (h < 0 || h > 360 || s > 100 || l > 100) {
    return null
  }

  return { h: h % 360, s, l }
}

export function formatRgb({ r, g, b }) {
  return `rgb(${clampByte(r)}, ${clampByte(g)}, ${clampByte(b)})`
}

export function formatHsl({ h, s, l }) {
  const hue = Math.round(((Number(h) % 360) + 360) % 360)
  const sat = Math.round(clampRange(Number(s), 0, 100))
  const light = Math.round(clampRange(Number(l), 0, 100))
  return `hsl(${hue}, ${sat}%, ${light}%)`
}

function linearizeChannel(channel) {
  const normalized = clampByte(channel) / 255
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4
}

export function getRelativeLuminance({ r, g, b }) {
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  )
}

export function getContrastRatio(rgbA, rgbB) {
  const lumA = getRelativeLuminance(rgbA)
  const lumB = getRelativeLuminance(rgbB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}

function getWcagGrade(ratio) {
  if (ratio >= 7) {
    return 'AAA'
  }
  if (ratio >= 4.5) {
    return 'AA'
  }
  if (ratio >= 3) {
    return 'AA Large'
  }
  return 'Low'
}

export function getContrastSummary(rgb) {
  const whiteRgb = { r: 255, g: 255, b: 255 }
  const darkRgb = { r: 26, g: 25, b: 23 }

  const whiteRatio = getContrastRatio(rgb, whiteRgb)
  const darkRatio = getContrastRatio(rgb, darkRgb)

  return {
    whiteRatio,
    darkRatio,
    whiteGrade: getWcagGrade(whiteRatio),
    darkGrade: getWcagGrade(darkRatio),
    recommendedText: whiteRatio >= darkRatio ? '#FFFFFF' : '#1A1917',
  }
}
