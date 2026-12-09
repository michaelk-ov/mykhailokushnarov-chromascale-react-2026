import { useEffect, useRef, useState } from 'react'
import styles from './HistoryList.module.css'

const TYPE_LABELS = {
  units: 'UNITS',
  clamp: 'CLAMP',
  color: 'COLOR',
}

export function HistoryList({ items, onRestore, onRemove, onClear }) {
  const [copiedId, setCopiedId] = useState('')
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedId('')
      }, 1400)
    } catch {
      setCopiedId('')
    }
  }

  return (
    <section
      className={styles.historySection}
      aria-label="Історія збережених обчислень"
    >
      <div className={styles.historyHeader}>
        <div className={styles.titleGroup}>
          <h2 className={styles.sectionTitle}>Збережені результати</h2>
          <span className={styles.countTag}>{items.length} / 12</span>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={onClear}
          >
            Очистити історію
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className={styles.emptyText}>
          Поки що немає збережених записів. Натисніть «Зберегти в історію» в
          будь-якому з інструментів.
        </p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.itemRow}>
              <div className={styles.itemMain}>
                <span className={styles.typeTag}>
                  {TYPE_LABELS[item.type] || 'ITEM'}
                </span>
                {item.swatchColor && (
                  <span
                    className={styles.colorDot}
                    style={{ backgroundColor: item.swatchColor }}
                    aria-hidden="true"
                  />
                )}
                <div className={styles.itemText}>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.itemMeta}>{item.subtitle}</span>
                </div>
              </div>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.actionButton}
                  onClick={() => handleCopy(item.id, item.copyValue)}
                >
                  {copiedId === item.id ? 'OK' : 'Копіювати'}
                </button>
                <button
                  type="button"
                  className={styles.actionButton}
                  onClick={() => onRestore(item)}
                >
                  Завантажити
                </button>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => onRemove(item.id)}
                  aria-label={`Видалити запис ${item.title}`}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
