import { useEffect, useState } from 'react'
import { ClampCalculator } from './components/ClampCalculator'
import { ColorConverter } from './components/ColorConverter'
import { HistoryList } from './components/HistoryList'
import { PxRemConverter } from './components/PxRemConverter'
import styles from './App.module.css'

const THEME_STORAGE_KEY = 'chromascale-theme'
const HISTORY_STORAGE_KEY = 'chromascale-history'
const MAX_HISTORY_ITEMS = 12

const TABS = [
  { id: 'units', tag: 'UNITS', label: 'Конвертер одиниць' },
  { id: 'clamp', tag: 'CLAMP', label: 'Калькулятор clamp()' },
  { id: 'color', tag: 'COLOR', label: 'Конвертер кольорів' },
]

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }
  return 'dark'
}

function getInitialHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ITEMS) : []
  } catch {
    return []
  }
}

function ThemeIcon({ theme }) {
  if (theme === 'dark') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    )
  }

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [activeTab, setActiveTab] = useState('units')
  const [history, setHistory] = useState(getInitialHistory)
  const [restoredPayloads, setRestoredPayloads] = useState({
    units: { key: 0, state: null },
    clamp: { key: 0, state: null },
    color: { key: 0, state: null },
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
  }, [history])

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'))
  }

  const handleSaveHistory = (entry) => {
    const newItem = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    }

    setHistory((prev) => {
      const deduplicated = prev.filter(
        (item) =>
          !(item.type === newItem.type && item.title === newItem.title),
      )
      return [newItem, ...deduplicated].slice(0, MAX_HISTORY_ITEMS)
    })
  }

  const handleRestoreHistory = (item) => {
    if (!item || !item.type) {
      return
    }
    setActiveTab(item.type)
    setRestoredPayloads((prev) => ({
      ...prev,
      [item.type]: {
        key: prev[item.type].key + 1,
        state: item.payload || null,
      },
    }))
  }

  const handleRemoveHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }

  const handleClearHistory = () => {
    setHistory([])
  }

  return (
    <div className={styles.pageShell}>
      <header className={styles.topBar}>
        <div className={styles.brandMark}>ChromaScale</div>

        <div className={styles.topActions}>
          <span className={styles.versionTag}>v1.0.0 · mvp</span>
          <button
            type="button"
            className={styles.themeButton}
            onClick={toggleTheme}
            aria-label="Перемкнути тему оформлення"
          >
            <ThemeIcon theme={theme} />
            <span>{theme === 'dark' ? 'Світла тема' : 'Темна тема'}</span>
          </button>
        </div>
      </header>

      <main>
        <section className={styles.introHeader}>
          <div>
            <p className={styles.heroEyebrow}>CSS UNITS · COLOR · CLAMP</p>
            <h1 className={styles.heroTitle}>ChromaScale</h1>
            <p className={styles.heroLead}>
              Інструмент для перерахунку CSS-одиниць, формул адаптивної
              типографіки та колірних моделей у єдиному інтерфейсі.
            </p>
          </div>
        </section>

        <nav className={styles.tabBar} aria-label="Інструменти ChromaScale">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                className={`${styles.tabButton} ${
                  isActive ? styles.tabActive : ''
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className={styles.tabTag}>{tab.tag}</span>
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <section className={styles.workspaceCard} aria-label="Робоча область">
          {activeTab === 'units' && (
            <PxRemConverter
              key={restoredPayloads.units.key}
              initialState={restoredPayloads.units.state}
              onSaveHistory={handleSaveHistory}
            />
          )}
          {activeTab === 'clamp' && (
            <ClampCalculator
              key={restoredPayloads.clamp.key}
              initialState={restoredPayloads.clamp.state}
              onSaveHistory={handleSaveHistory}
            />
          )}
          {activeTab === 'color' && (
            <ColorConverter
              key={restoredPayloads.color.key}
              initialState={restoredPayloads.color.state}
              onSaveHistory={handleSaveHistory}
            />
          )}
        </section>

        <HistoryList
          items={history}
          onRestore={handleRestoreHistory}
          onRemove={handleRemoveHistory}
          onClear={handleClearHistory}
        />
      </main>

      <footer className={styles.footer}>
        <span>ChromaScale · Кушнарьов Михайло</span>
        <span>React 19 · Vite 8 · 2026</span>
      </footer>
    </div>
  )
}

export default App