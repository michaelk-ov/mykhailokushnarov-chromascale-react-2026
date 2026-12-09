import { useEffect, useId, useRef, useState } from 'react'
import {
  calculateClamp,
  DEFAULT_BASE_FONT_SIZE,
  evaluateClampAtViewport,
  formatNumber,
  pxToRem,
} from '../utils/unitMath'
import styles from './ClampCalculator.module.css'

const CLAMP_PRESETS = [
  {
    label: 'Body (15–18px)',
    minSize: '15',
    maxSize: '18',
    minVp: '360',
    maxVp: '1280',
  },
  {
    label: 'Heading (24–48px)',
    minSize: '24',
    maxSize: '48',
    minVp: '360',
    maxVp: '1280',
  },
  {
    label: 'Hero (32–64px)',
    minSize: '32',
    maxSize: '64',
    minVp: '375',
    maxVp: '1440',
  },
]

export function ClampCalculator() {
  const minSizeId = useId()
  const maxSizeId = useId()
  const minVpId = useId()
  const maxVpId = useId()
  const baseId = useId()
  const sliderId = useId()

  const [minSize, setMinSize] = useState('24')
  const [maxSize, setMaxSize] = useState('48')
  const [minViewport, setMinViewport] = useState('360')
  const [maxViewport, setMaxViewport] = useState('1280')
  const [baseFontSize, setBaseFontSize] = useState(
    String(DEFAULT_BASE_FONT_SIZE),
  )
  const [viewportPreview, setViewportPreview] = useState(820)
  const [copied, setCopied] = useState(false)

  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const clampResult = calculateClamp({
    minSizePx: minSize,
    maxSizePx: maxSize,
    minViewportPx: minViewport,
    maxViewportPx: maxViewport,
    baseFontSize,
  })

  const evaluatedPx = evaluateClampAtViewport(
    {
      minSizePx: minSize,
      maxSizePx: maxSize,
      minViewportPx: minViewport,
      maxViewportPx: maxViewport,
    },
    viewportPreview,
  )

  const evaluatedRem =
    evaluatedPx !== null ? pxToRem(evaluatedPx, baseFontSize) : null

  const applyPreset = (preset) => {
    setMinSize(preset.minSize)
    setMaxSize(preset.maxSize)
    setMinViewport(preset.minVp)
    setMaxViewport(preset.maxVp)
  }

  const handleCopyCss = async () => {
    if (!clampResult.valid) {
      return
    }
    try {
      await navigator.clipboard.writeText(clampResult.css)
      setCopied(true)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 1400)
    } catch {
      setCopied(false)
    }
  }

  const visualSamplePx =
    evaluatedPx !== null ? Math.min(56, Math.max(12, evaluatedPx)) : 24

  return (
    <div className={styles.panel}>
      <div className={styles.presetsBar}>
        <span className={styles.fieldLabel}>Готові пресети шкали</span>
        <div className={styles.presetButtons}>
          {CLAMP_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={styles.presetButton}
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.inputsGrid}>
        <div className={styles.inputGroup}>
          <label htmlFor={minSizeId} className={styles.fieldLabel}>
            Min розмір (px)
          </label>
          <input
            id={minSizeId}
            type="number"
            min="1"
            step="any"
            className={styles.numberInput}
            value={minSize}
            onChange={(event) => setMinSize(event.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor={maxSizeId} className={styles.fieldLabel}>
            Max розмір (px)
          </label>
          <input
            id={maxSizeId}
            type="number"
            min="1"
            step="any"
            className={styles.numberInput}
            value={maxSize}
            onChange={(event) => setMaxSize(event.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor={minVpId} className={styles.fieldLabel}>
            Min екран (px)
          </label>
          <input
            id={minVpId}
            type="number"
            min="1"
            step="1"
            className={styles.numberInput}
            value={minViewport}
            onChange={(event) => setMinViewport(event.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor={maxVpId} className={styles.fieldLabel}>
            Max екран (px)
          </label>
          <input
            id={maxVpId}
            type="number"
            min="1"
            step="1"
            className={styles.numberInput}
            value={maxViewport}
            onChange={(event) => setMaxViewport(event.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor={baseId} className={styles.fieldLabel}>
            Base font (px)
          </label>
          <input
            id={baseId}
            type="number"
            min="1"
            step="1"
            className={styles.numberInput}
            value={baseFontSize}
            onChange={(event) => setBaseFontSize(event.target.value)}
          />
        </div>
      </div>

      <div className={styles.resultBox}>
        {clampResult.valid ? (
          <p className={styles.resultValue}>{clampResult.css}</p>
        ) : (
          <p className={styles.errorText} role="alert">
            {clampResult.error}
          </p>
        )}

        <button
          type="button"
          className={styles.copyButton}
          disabled={!clampResult.valid}
          onClick={handleCopyCss}
        >
          {copied ? 'Скопійовано' : 'Копіювати clamp()'}
        </button>
      </div>

      <div className={styles.simulatorBox}>
        <div className={styles.simulatorHeader}>
          <label htmlFor={sliderId} className={styles.fieldLabel}>
            Симулятор ширини екрана
          </label>
          <span className={styles.simulatorStats}>
            {viewportPreview}px →{' '}
            {evaluatedPx !== null ? `${formatNumber(evaluatedPx, 2)}px` : '—'}
            {evaluatedRem !== null
              ? ` (${formatNumber(evaluatedRem, 4)}rem)`
              : ''}
          </span>
        </div>

        <input
          id={sliderId}
          type="range"
          min="280"
          max="1600"
          step="10"
          className={styles.slider}
          value={viewportPreview}
          onChange={(event) => setViewportPreview(Number(event.target.value))}
        />

        <div className={styles.sliderScale}>
          <span>280px</span>
          <span>820px</span>
          <span>1600px</span>
        </div>

        <p
          className={styles.liveSample}
          style={{ fontSize: `${visualSamplePx}px` }}
        >
          Адаптивний заголовок ChromaScale
        </p>
      </div>
    </div>
  )
}
