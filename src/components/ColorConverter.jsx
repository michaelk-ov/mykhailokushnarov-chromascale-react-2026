import { useEffect, useId, useRef, useState } from 'react'
import {
  formatHsl,
  formatRgb,
  getContrastSummary,
  hexToRgb,
  hslToRgb,
  normalizeHex,
  parseHslString,
  parseRgbString,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorMath'
import styles from './ColorConverter.module.css'

const COLOR_PRESETS = [
  { label: '#8AB4F8', hex: '#8AB4F8' },
  { label: '#202124', hex: '#202124' },
  { label: '#C84B31', hex: '#C84B31' },
  { label: '#3D5A45', hex: '#3D5A45' },
  { label: '#1D4ED8', hex: '#1D4ED8' },
]

const INITIAL_HEX = '#8AB4F8'
const INITIAL_RGB = hexToRgb(INITIAL_HEX)

export function ColorConverter({ initialState, onSaveHistory }) {
  const pickerId = useId()
  const hexId = useId()
  const rgbId = useId()
  const hslId = useId()

  const startHex = normalizeHex(initialState?.hex ?? INITIAL_HEX) || INITIAL_HEX
  const startRgb = hexToRgb(startHex) || INITIAL_RGB
  const startHsl = rgbToHsl(startRgb)

  const [currentHex, setCurrentHex] = useState(startHex)
  const [hexInput, setHexInput] = useState(startHex)
  const [rgbInput, setRgbInput] = useState(formatRgb(startRgb))
  const [hslInput, setHslInput] = useState(formatHsl(startHsl))
  const [invalidField, setInvalidField] = useState('')
  const [copiedKey, setCopiedKey] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)

  const copyTimerRef = useRef(null)
  const saveTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  const applyFromRgb = (rgb, sourceField) => {
    const normalizedHex = rgbToHex(rgb)
    const hsl = rgbToHsl(rgb)

    setCurrentHex(normalizedHex)
    setInvalidField('')

    if (sourceField !== 'hex') {
      setHexInput(normalizedHex)
    }
    if (sourceField !== 'rgb') {
      setRgbInput(formatRgb(rgb))
    }
    if (sourceField !== 'hsl') {
      setHslInput(formatHsl(hsl))
    }
  }

  const handlePickerChange = (nextHex) => {
    const rgb = hexToRgb(nextHex)
    if (!rgb) {
      return
    }
    const normalized = rgbToHex(rgb)
    setHexInput(normalized)
    applyFromRgb(rgb, 'picker')
  }

  const handleHexChange = (nextValue) => {
    setHexInput(nextValue)
    const normalized = normalizeHex(nextValue)
    if (!normalized) {
      setInvalidField('hex')
      return
    }
    const rgb = hexToRgb(normalized)
    if (rgb) {
      applyFromRgb(rgb, 'hex')
    }
  }

  const handleRgbChange = (nextValue) => {
    setRgbInput(nextValue)
    const parsed = parseRgbString(nextValue)
    if (!parsed) {
      setInvalidField('rgb')
      return
    }
    applyFromRgb(parsed, 'rgb')
  }

  const handleHslChange = (nextValue) => {
    setHslInput(nextValue)
    const parsed = parseHslString(nextValue)
    if (!parsed) {
      setInvalidField('hsl')
      return
    }
    const rgb = hslToRgb(parsed)
    applyFromRgb(rgb, 'hsl')
  }

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedKey('')
      }, 1400)
    } catch {
      setCopiedKey('')
    }
  }

  const activeRgb = hexToRgb(currentHex) || INITIAL_RGB
  const activeHsl = rgbToHsl(activeRgb)
  const contrast = getContrastSummary(activeRgb)

  const handleSave = () => {
    if (!onSaveHistory) {
      return
    }
    onSaveHistory({
      type: 'color',
      title: `${currentHex} · ${formatRgb(activeRgb)}`,
      subtitle: `${formatHsl(activeHsl)} · WCAG ${contrast.recommendedText}`,
      copyValue: currentHex,
      swatchColor: currentHex,
      payload: {
        hex: currentHex,
      },
    })
    setSavedNotice(true)
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
    }
    saveTimerRef.current = setTimeout(() => {
      setSavedNotice(false)
    }, 1400)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.presetsRow}>
        <span className={styles.fieldLabel}>Базова палітра</span>
        <div className={styles.presetButtons}>
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              className={`${styles.presetButton} ${
                currentHex === preset.hex ? styles.presetActive : ''
              }`}
              onClick={() => handlePickerChange(preset.hex)}
            >
              <span
                className={styles.presetDot}
                style={{ backgroundColor: preset.hex }}
              />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.inputsColumn}>
          <div className={styles.formatCard}>
            <div className={styles.formatHeader}>
              <label htmlFor={hexId} className={styles.fieldLabel}>
                HEX
              </label>
              <button
                type="button"
                className={styles.copyButton}
                onClick={() => handleCopy('hex', currentHex)}
              >
                {copiedKey === 'hex' ? 'OK' : 'Копіювати'}
              </button>
            </div>
            <div className={styles.inputRow}>
              <input
                id={pickerId}
                type="color"
                aria-label="Обрати колір на палітрі"
                className={styles.colorPicker}
                value={currentHex}
                onChange={(event) => handlePickerChange(event.target.value)}
              />
              <input
                id={hexId}
                type="text"
                className={`${styles.textInput} ${
                  invalidField === 'hex' ? styles.inputError : ''
                }`}
                value={hexInput}
                onChange={(event) => handleHexChange(event.target.value)}
                placeholder="#8AB4F8"
              />
            </div>
            {invalidField === 'hex' && (
              <p className={styles.errorHint} role="alert">
                Формат: #RGB або #RRGGBB
              </p>
            )}
          </div>

          <div className={styles.formatCard}>
            <div className={styles.formatHeader}>
              <label htmlFor={rgbId} className={styles.fieldLabel}>
                RGB
              </label>
              <button
                type="button"
                className={styles.copyButton}
                onClick={() => handleCopy('rgb', formatRgb(activeRgb))}
              >
                {copiedKey === 'rgb' ? 'OK' : 'Копіювати'}
              </button>
            </div>
            <input
              id={rgbId}
              type="text"
              className={`${styles.textInput} ${
                invalidField === 'rgb' ? styles.inputError : ''
              }`}
              value={rgbInput}
              onChange={(event) => handleRgbChange(event.target.value)}
              placeholder="rgb(138, 180, 248)"
            />
            {invalidField === 'rgb' && (
              <p className={styles.errorHint} role="alert">
                Формат: rgb(0–255, 0–255, 0–255)
              </p>
            )}
          </div>

          <div className={styles.formatCard}>
            <div className={styles.formatHeader}>
              <label htmlFor={hslId} className={styles.fieldLabel}>
                HSL
              </label>
              <button
                type="button"
                className={styles.copyButton}
                onClick={() => handleCopy('hsl', formatHsl(activeHsl))}
              >
                {copiedKey === 'hsl' ? 'OK' : 'Копіювати'}
              </button>
            </div>
            <input
              id={hslId}
              type="text"
              className={`${styles.textInput} ${
                invalidField === 'hsl' ? styles.inputError : ''
              }`}
              value={hslInput}
              onChange={(event) => handleHslChange(event.target.value)}
              placeholder="hsl(217, 89%, 76%)"
            />
            {invalidField === 'hsl' && (
              <p className={styles.errorHint} role="alert">
                Формат: hsl(0–360, 0–100%, 0–100%)
              </p>
            )}
          </div>
        </div>

        <div className={styles.previewColumn}>
          <div
            className={styles.swatchBanner}
            style={{
              backgroundColor: currentHex,
              color: contrast.recommendedText,
            }}
          >
            <span className={styles.swatchHexLabel}>{currentHex}</span>
            <p className={styles.swatchSampleTitle}>Приклад тексту на фоні</p>
          </div>

          <div className={styles.contrastGrid}>
            <div className={styles.contrastCard}>
              <span className={styles.contrastTitle}>Білий текст (#FFF)</span>
              <span className={styles.contrastRatio}>
                {contrast.whiteRatio}:1
              </span>
              <span className={styles.contrastGrade}>
                WCAG {contrast.whiteGrade}
              </span>
            </div>

            <div className={styles.contrastCard}>
              <span className={styles.contrastTitle}>
                Темний текст (#1A1917)
              </span>
              <span className={styles.contrastRatio}>
                {contrast.darkRatio}:1
              </span>
              <span className={styles.contrastGrade}>
                WCAG {contrast.darkGrade}
              </span>
            </div>
          </div>

          <p className={styles.recommendation}>
            Рекомендований колір тексту: {contrast.recommendedText}
          </p>

          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSave}
          >
            {savedNotice ? 'Збережено' : 'Зберегти в історію'}
          </button>
        </div>
      </div>
    </div>
  )
}
