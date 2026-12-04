import { useEffect, useRef, useState } from 'react'
import styles from './App.module.css'

const THEME_STORAGE_KEY = 'chromascale-theme'

const ENVIRONMENT_SPECS = [
  { key: 'Фреймворк', value: 'React 19 + Vite 8' },
  { key: 'Стилізація', value: 'CSS Modules' },
  { key: 'Аналіз коду', value: 'ESLint + Stylelint' },
  { key: 'Документація', value: 'PRD.md' },
]

const THEME_SWATCHES = {
  dark: [
    { name: 'Canvas', hex: '#202124' },
    { name: 'Surface', hex: '#292A2D' },
    { name: 'Elevated', hex: '#35363A' },
    { name: 'Accent', hex: '#8AB4F8' },
    { name: 'Ink', hex: '#E8EAED' },
  ],
  light: [
    { name: 'Paper', hex: '#F6F4EF' },
    { name: 'Surface', hex: '#EFECE6' },
    { name: 'Elevated', hex: '#E5E0D5' },
    { name: 'Accent', hex: '#1D4ED8' },
    { name: 'Ink', hex: '#1A1917' },
  ],
}

const MINI_SWATCH_COLORS = ['#202124', '#8AB4F8', '#3D5A45', '#C84B31']

const MVP_MODULES = [
  {
    tag: 'UNITS',
    title: 'Конвертер одиниць верстки',
    syntax: '16px ↔ 1rem / 1em',
    description:
      'Перерахунок пікселів у відносні одиниці з довільним базовим розміром шрифту та таблицею типової шкали.',
  },
  {
    tag: 'COLOR',
    title: 'Конвертер форматів кольору',
    syntax: '#202124 ↔ rgb(32, 33, 36) ↔ hsl(225, 6%, 13%)',
    description:
      'Синхронне перетворення HEX, RGB та HSL із живим зразком відтінку й швидким копіюванням рядка.',
  },
  {
    tag: 'CLAMP',
    title: 'Калькулятор адаптивного clamp()',
    syntax: 'clamp(1rem, 0.82rem + 0.9vw, 1.75rem)',
    description:
      'Обчислення лінійної формули плавного масштабування між мінімальною та максимальною шириною екрана.',
  },
]

const WORKSPACE_STRUCTURE = [
  { path: 'src/components/', note: 'UI-модулі (етап MVP)' },
  { path: 'src/utils/', note: 'математика одиниць і кольорів' },
  { path: 'src/index.css', note: 'токени світлої та темної тем' },
  { path: '.stylelintrc.json', note: 'camelCase + standard rules' },
]

const CHECKS_STATUS = [
  { cmd: 'pnpm lint', note: 'ESLint + Stylelint: active' },
  { cmd: 'pnpm build', note: 'Vite production bundle: ready' },
  { cmd: 'localStorage', note: 'збереження теми оформлення' },
  { cmd: 'GitHub Issues', note: 'план декомпозиції задач' },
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

function ModulePreview({ tag }) {
  if (tag === 'UNITS') {
    return (
      <div className={styles.scaleSpecimen} aria-hidden="true">
        <span className={styles.scaleStepSm}>Aa</span>
        <span className={styles.scaleStepMd}>Aa</span>
        <span className={styles.scaleStepLg}>Aa</span>
      </div>
    )
  }

  if (tag === 'COLOR') {
    return (
      <div className={styles.miniSwatches} aria-hidden="true">
        {MINI_SWATCH_COLORS.map((hex) => (
          <span
            key={hex}
            className={styles.miniSwatch}
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.clampRuler} aria-hidden="true">
      <div className={styles.clampTrack}>
        <div className={styles.clampFill} />
      </div>
      <div className={styles.clampLabels}>
        <span>360px</span>
        <span>1440px</span>
      </div>
    </div>
  )
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [copiedHex, setCopiedHex] = useState('')
  const copyTimerRef = useRef(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'))
  }

  const handleCopyHex = async (hex) => {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedHex(hex)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedHex('')
      }, 1400)
    } catch {
      setCopiedHex('')
    }
  }

  const swatches = THEME_SWATCHES[theme]

  return (
    <div className={styles.pageShell}>
      <header className={styles.topBar}>
        <div className={styles.brandMark}>ChromaScale</div>

        <div className={styles.topActions}>
          <span className={styles.versionTag}>v0.1.0 · setup</span>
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
        <section className={styles.heroSection}>
          <div>
            <p className={styles.heroEyebrow}>CSS UNITS · COLOR · CLAMP</p>
            <h1 className={styles.heroTitle}>ChromaScale</h1>
            <p className={styles.heroLead}>
              Робочий інструмент для перерахунку CSS-одиниць, формул{' '}
              <code className={styles.inlineCode}>clamp()</code> та колірних
              моделей HEX, RGB і HSL. Базовий каркас репозиторію для етапу
              розробки MVP.
            </p>
          </div>

          <aside className={styles.specPanel} aria-label="Конфігурація стеку">
            <h2 className={styles.specHeading}>Конфігурація проєкту</h2>
            <ul className={styles.specList}>
              {ENVIRONMENT_SPECS.map((item) => (
                <li key={item.key} className={styles.specRow}>
                  <span className={styles.specKey}>{item.key}</span>
                  <span className={styles.specValue}>{item.value}</span>
                </li>
              ))}
              <li className={styles.specRow}>
                <span className={styles.specKey}>Активна тема</span>
                <span className={styles.specValue}>
                  {theme === 'dark' ? 'Dark (Graphite)' : 'Light (Paper)'}
                </span>
              </li>
            </ul>
          </aside>
        </section>

        <section
          className={styles.paletteSection}
          aria-label="Палітра активної теми"
        >
          <div className={styles.paletteHeader}>
            <h2 className={styles.paletteLabel}>Палітра активної теми</h2>
            <span className={styles.paletteHint}>
              Натисни на колір, щоб скопіювати HEX
            </span>
          </div>

          <div className={styles.paletteGrid}>
            {swatches.map((swatch) => {
              const isCopied = copiedHex === swatch.hex
              return (
                <button
                  key={swatch.name}
                  type="button"
                  className={styles.swatchCard}
                  onClick={() => handleCopyHex(swatch.hex)}
                  aria-label={`Скопіювати ${swatch.name} ${swatch.hex}`}
                >
                  <span
                    className={styles.swatchColor}
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className={styles.swatchMeta}>
                    <span className={styles.swatchName}>{swatch.name}</span>
                    <span
                      className={
                        isCopied ? styles.swatchCopied : styles.swatchCode
                      }
                    >
                      {isCopied ? 'OK' : swatch.hex}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className={styles.sectionBlock} aria-label="Модулі MVP">
          <h2 className={styles.sectionTitle}>Модулі майбутнього MVP</h2>

          <div className={styles.roadmapList}>
            {MVP_MODULES.map((item) => (
              <article key={item.tag} className={styles.roadmapRow}>
                <span className={styles.rowTag}>{item.tag}</span>
                <div className={styles.rowMain}>
                  <h3 className={styles.rowTitle}>{item.title}</h3>
                  <code className={styles.rowSyntax}>{item.syntax}</code>
                  <p className={styles.rowDescription}>{item.description}</p>
                </div>
                <div className={styles.rowPreview}>
                  <ModulePreview tag={item.tag} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className={styles.sectionBlockClean}
          aria-label="Структура і перевірки"
        >
          <h2 className={styles.sectionTitle}>Структура та перевірки</h2>

          <div className={styles.setupGrid}>
            <div className={styles.setupColumn}>
              <h3 className={styles.setupLabel}>Директорії та конфіги</h3>
              <ul className={styles.treeList}>
                {WORKSPACE_STRUCTURE.map((entry) => (
                  <li key={entry.path} className={styles.treeItem}>
                    <span>{entry.path}</span>
                    <span className={styles.treeNote}>{entry.note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.setupColumn}>
              <h3 className={styles.setupLabel}>Інструменти контролю</h3>
              <ul className={styles.treeList}>
                {CHECKS_STATUS.map((check) => (
                  <li key={check.cmd} className={styles.treeItem}>
                    <span>{check.cmd}</span>
                    <span className={styles.treeNote}>{check.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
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