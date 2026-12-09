import { useEffect, useState } from 'react'
import { ClampCalculator } from './components/ClampCalculator'
import { PxRemConverter } from './components/PxRemConverter'
import styles from './App.module.css'

const THEME_STORAGE_KEY = 'chromascale-theme'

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

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'))
  }

  return (
    <div className={styles.pageShell}>
      <header className={styles.topBar}>
        <div className={styles.brandMark}>ChromaScale</div>

        <div className={styles.topActions}>
          <span className={styles.versionTag}>v0.2.0 · mvp</span>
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
          {activeTab === 'units' && <PxRemConverter />}
          {activeTab === 'clamp' && <ClampCalculator />}
          {activeTab === 'color' && (
            <div className={styles.placeholderCard}>
              <h2 className={styles.placeholderTitle}>
                Конвертер кольорів (HEX / RGB / HSL)
              </h2>
              <p className={styles.placeholderText}>
                Модуль у розробці в межах наступної задачі (Issue #5).
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <span>ChromaScale · Кушнарьов Михайло</span>
        <span>React 19 · Vite 8 · 2026</span>
      </footer>
    </div>
  )
}

export default App