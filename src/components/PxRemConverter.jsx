import { useEffect, useId, useRef, useState } from 'react'
import {
  buildTypographyScale,
  DEFAULT_BASE_FONT_SIZE,
  formatNumber,
  pxToRem,
  remToPx,
} from '../utils/unitMath'
import styles from './PxRemConverter.module.css'

const BASE_PRESETS = [14, 16, 18, 20]

export function PxRemConverter({ initialState, onSaveHistory }) {
  const baseInputId = useId()
  const pxInputId = useId()
  const remInputId = useId()

  const [baseValue, setBaseValue] = useState(
    initialState?.baseValue ?? String(DEFAULT_BASE_FONT_SIZE),
  )
  const [pxValue, setPxValue] = useState(initialState?.pxValue ?? '24')
  const [remValue, setRemValue] = useState(initialState?.remValue ?? '1.5')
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

  const parsedBase = Number(baseValue)
  const isBaseValid = Number.isFinite(parsedBase) && parsedBase > 0
  const parsedPx = Number(pxValue)
  const isPxValid = pxValue.trim() !== '' && Number.isFinite(parsedPx) && parsedPx >= 0

  const handleBaseChange = (nextBaseStr) => {
    setBaseValue(nextBaseStr)
    const nextBase = Number(nextBaseStr)
    if (Number.isFinite(nextBase) && nextBase > 0 && pxValue.trim() !== '') {
      const nextRem = pxToRem(pxValue, nextBase)
      if (nextRem !== null) {
        setRemValue(formatNumber(nextRem, 4))
      }
    }
  }

  const handlePxChange = (nextPxStr) => {
    setPxValue(nextPxStr)
    if (nextPxStr.trim() === '') {
      setRemValue('')
      return
    }
    const nextRem = pxToRem(nextPxStr, baseValue)
    if (nextRem !== null) {
      setRemValue(formatNumber(nextRem, 4))
    }
  }

  const handleRemChange = (nextRemStr) => {
    setRemValue(nextRemStr)
    if (nextRemStr.trim() === '') {
      setPxValue('')
      return
    }
    const nextPx = remToPx(nextRemStr, baseValue)
    if (nextPx !== null) {
      setPxValue(formatNumber(nextPx, 2))
    }
  }

  const handleCopy = async (key, text) => {
    if (!text) {
      return
    }
    try {
      await navigator.clipboard.writeText(text)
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

  const scaleRows = buildTypographyScale(
    isBaseValid ? parsedBase : DEFAULT_BASE_FONT_SIZE,
  )
  const clampedPreviewPx = isPxValid
    ? Math.min(48, Math.max(12, parsedPx))
    : 16

  const pxFormatted = isPxValid ? `${formatNumber(parsedPx, 2)}px` : ''
  const remFormatted =
    remValue.trim() !== '' && Number.isFinite(Number(remValue))
      ? `${formatNumber(Number(remValue), 4)}rem`
      : ''
  const emFormatted =
    remValue.trim() !== '' && Number.isFinite(Number(remValue))
      ? `${formatNumber(Number(remValue), 4)}em`
      : ''

  const handleSave = () => {
    if (!isBaseValid || !isPxValid || !remFormatted || !onSaveHistory) {
      return
    }
    onSaveHistory({
      type: 'units',
      title: `${pxFormatted} = ${remFormatted}`,
      subtitle: `Base: ${formatNumber(parsedBase, 2)}px · ${emFormatted}`,
      copyValue: remFormatted,
      payload: {
        baseValue,
        pxValue,
        remValue,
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
      <div className={styles.topRow}>
        <div className={styles.baseGroup}>
          <label htmlFor={baseInputId} className={styles.fieldLabel}>
            Базовий шрифт (root font-size, px)
          </label>
          <div className={styles.baseControls}>
            <input
              id={baseInputId}
              type="number"
              min="1"
              step="1"
              className={styles.smallInput}
              value={baseValue}
              onChange={(event) => handleBaseChange(event.target.value)}
            />
            <div className={styles.presetGroup} aria-label="Швидкі значення">
              {BASE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`${styles.presetButton} ${
                    Number(baseValue) === preset ? styles.presetActive : ''
                  }`}
                  onClick={() => handleBaseChange(String(preset))}
                >
                  {preset}px
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.saveButton}
          disabled={!isBaseValid || !isPxValid || !remFormatted}
          onClick={handleSave}
        >
          {savedNotice ? 'Збережено' : 'Зберегти в історію'}
        </button>
      </div>

      {!isBaseValid && (
        <p className={styles.errorNote} role="alert">
          Вкажіть базовий розмір шрифту більший за 0.
        </p>
      )}

      <div className={styles.converterGrid}>
        <div className={styles.fieldCard}>
          <div className={styles.fieldHeader}>
            <label htmlFor={pxInputId} className={styles.fieldLabel}>
              Пікселі (px)
            </label>
            <button
              type="button"
              className={styles.copyButton}
              disabled={!pxFormatted}
              onClick={() => handleCopy('px', pxFormatted)}
            >
              {copiedKey === 'px' ? 'Скопійовано' : 'Копіювати px'}
            </button>
          </div>
          <input
            id={pxInputId}
            type="number"
            min="0"
            step="any"
            className={styles.unitInput}
            value={pxValue}
            onChange={(event) => handlePxChange(event.target.value)}
            placeholder="24"
          />
        </div>

        <div className={styles.fieldCard}>
          <div className={styles.fieldHeader}>
            <label htmlFor={remInputId} className={styles.fieldLabel}>
              Відносні одиниці (rem / em)
            </label>
            <div className={styles.copyActions}>
              <button
                type="button"
                className={styles.copyButton}
                disabled={!remFormatted}
                onClick={() => handleCopy('rem', remFormatted)}
              >
                {copiedKey === 'rem' ? 'OK' : 'Копіювати rem'}
              </button>
              <button
                type="button"
                className={styles.copyButton}
                disabled={!emFormatted}
                onClick={() => handleCopy('em', emFormatted)}
              >
                {copiedKey === 'em' ? 'OK' : 'Копіювати em'}
              </button>
            </div>
          </div>
          <input
            id={remInputId}
            type="number"
            min="0"
            step="any"
            className={styles.unitInput}
            value={remValue}
            onChange={(event) => handleRemChange(event.target.value)}
            placeholder="1.5"
          />
        </div>
      </div>

      <div className={styles.previewBox}>
        <div className={styles.previewHeader}>
          <span className={styles.fieldLabel}>Попередній перегляд розміру</span>
          <span className={styles.previewMeta}>
            {pxFormatted || '—'} · {remFormatted || '—'}
          </span>
        </div>
        <p
          className={styles.previewSample}
          style={{ fontSize: `${clampedPreviewPx}px` }}
        >
          ChromaScale — приклад масштабу тексту
        </p>
      </div>

      <div className={styles.scaleSection}>
        <div className={styles.scaleHeader}>
          <span className={styles.fieldLabel}>Шкала типових розмірів</span>
          <span className={styles.scaleHint}>
            Натисни рядок, щоб підставити значення
          </span>
        </div>
        <div className={styles.scaleTable}>
          {scaleRows.map((row) => (
            <button
              key={row.px}
              type="button"
              className={`${styles.scaleRow} ${
                Number(pxValue) === row.px ? styles.scaleRowActive : ''
              }`}
              onClick={() => handlePxChange(String(row.px))}
            >
              <span>{row.px}px</span>
              <span className={styles.scaleRem}>{row.rem}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
