export const DEFAULT_BASE_FONT_SIZE = 16

export const TYPOGRAPHY_SCALE_PX = [12, 14, 16, 18, 20, 24, 30, 36, 48]

export function roundNumber(value, decimals = 4) {
  if (!Number.isFinite(value)) {
    return 0
  }
  const factor = 10 ** decimals
  return Math.round((value + Number.EPSILON) * factor) / factor
}

export function formatNumber(value, decimals = 4) {
  const rounded = roundNumber(value, decimals)
  return Object.is(rounded, -0) ? '0' : String(rounded)
}

export function pxToRem(px, baseFontSize = DEFAULT_BASE_FONT_SIZE) {
  const pxNum = Number(px)
  const baseNum = Number(baseFontSize)
  if (!Number.isFinite(pxNum) || !Number.isFinite(baseNum) || baseNum <= 0) {
    return null
  }
  return roundNumber(pxNum / baseNum, 4)
}

export function remToPx(rem, baseFontSize = DEFAULT_BASE_FONT_SIZE) {
  const remNum = Number(rem)
  const baseNum = Number(baseFontSize)
  if (!Number.isFinite(remNum) || !Number.isFinite(baseNum) || baseNum <= 0) {
    return null
  }
  return roundNumber(remNum * baseNum, 2)
}

export function buildTypographyScale(baseFontSize = DEFAULT_BASE_FONT_SIZE) {
  const baseNum = Number(baseFontSize)
  const safeBase =
    Number.isFinite(baseNum) && baseNum > 0 ? baseNum : DEFAULT_BASE_FONT_SIZE

  return TYPOGRAPHY_SCALE_PX.map((px) => {
    const relative = formatNumber(px / safeBase, 4)
    return {
      px,
      rem: `${relative}rem`,
      em: `${relative}em`,
    }
  })
}

export function calculateClamp({
  minSizePx,
  maxSizePx,
  minViewportPx,
  maxViewportPx,
  baseFontSize = DEFAULT_BASE_FONT_SIZE,
}) {
  const minSize = Number(minSizePx)
  const maxSize = Number(maxSizePx)
  const minVp = Number(minViewportPx)
  const maxVp = Number(maxViewportPx)
  const base = Number(baseFontSize)

  if (
    !Number.isFinite(minSize) ||
    !Number.isFinite(maxSize) ||
    !Number.isFinite(minVp) ||
    !Number.isFinite(maxVp) ||
    !Number.isFinite(base)
  ) {
    return { valid: false, error: 'Усі параметри мають бути числами.' }
  }

  if (base <= 0) {
    return {
      valid: false,
      error: 'Базовий розмір шрифту має бути більшим за 0.',
    }
  }

  if (minSize <= 0 || maxSize <= 0) {
    return {
      valid: false,
      error: 'Мінімальний та максимальний розміри мають бути більшими за 0.',
    }
  }

  if (minSize > maxSize) {
    return {
      valid: false,
      error: 'Мінімальний розмір не може перевищувати максимальний.',
    }
  }

  if (minVp <= 0 || maxVp <= minVp) {
    return {
      valid: false,
      error: 'Максимальна ширина екрана має бути більшою за мінімальну.',
    }
  }

  const slope = (maxSize - minSize) / (maxVp - minVp)
  const slopeVw = roundNumber(slope * 100, 4)
  const interceptPx = minSize - slope * minVp
  const interceptRem = roundNumber(interceptPx / base, 4)
  const minRem = formatNumber(minSize / base, 4)
  const maxRem = formatNumber(maxSize / base, 4)

  let preferred = `${minRem}rem`
  if (slopeVw !== 0) {
    if (interceptRem === 0) {
      preferred = `${formatNumber(slopeVw, 4)}vw`
    } else if (interceptRem > 0) {
      preferred = `${formatNumber(interceptRem, 4)}rem + ${formatNumber(slopeVw, 4)}vw`
    } else {
      preferred = `${formatNumber(slopeVw, 4)}vw - ${formatNumber(Math.abs(interceptRem), 4)}rem`
    }
  }

  return {
    valid: true,
    error: '',
    css: `clamp(${minRem}rem, ${preferred}, ${maxRem}rem)`,
    minRem,
    maxRem,
    slopeVw,
    interceptRem,
  }
}

export function evaluateClampAtViewport(
  { minSizePx, maxSizePx, minViewportPx, maxViewportPx },
  viewportPx,
) {
  const minSize = Number(minSizePx)
  const maxSize = Number(maxSizePx)
  const minVp = Number(minViewportPx)
  const maxVp = Number(maxViewportPx)
  const vp = Number(viewportPx)

  if (
    !Number.isFinite(minSize) ||
    !Number.isFinite(maxSize) ||
    !Number.isFinite(minVp) ||
    !Number.isFinite(maxVp) ||
    !Number.isFinite(vp) ||
    maxVp <= minVp ||
    minSize > maxSize
  ) {
    return null
  }

  if (vp <= minVp) {
    return roundNumber(minSize, 2)
  }
  if (vp >= maxVp) {
    return roundNumber(maxSize, 2)
  }

  const progress = (vp - minVp) / (maxVp - minVp)
  return roundNumber(minSize + (maxSize - minSize) * progress, 2)
}
