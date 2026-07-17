import { useEffect, useMemo, useRef, useState } from 'react'
import Creature3D from './components/Creature3D.jsx'
import MoodCheckIn from './components/MoodCheckIn.jsx'
import CareActions from './components/CareActions.jsx'
import ResourcesFooter from './components/ResourcesFooter.jsx'
import {
  computeIdleState,
  computeState,
  pickMessage,
  pickGreeting,
} from './lib/creature.js'
import {
  getRecentMoods,
  getTodayCheckin,
  getYesterdayCheckin,
  saveCheckin,
  getTheme,
  setTheme as persistTheme,
} from './lib/storage.js'

export default function App() {
  const [mood, setMood] = useState(() => getTodayCheckin()?.mood ?? null)
  const [message, setMessage] = useState('')
  const messageIndexRef = useRef(-1)
  const [bump, setBump] = useState(0)
  const [nudge, setNudge] = useState(null)
  const [activeAction, setActiveAction] = useState(null)
  const [theme, setThemeState] = useState(() => getTheme())

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', theme)
    }
    persistTheme(theme)
  }, [theme])

  const greeting = useMemo(() => {
    if (mood !== null) return null
    const yesterday = getYesterdayCheckin()
    return pickGreeting(yesterday?.mood ?? null)
  }, [mood])

  const state = useMemo(() => {
    if (mood === null) return computeIdleState()
    const recent = getRecentMoods(3)
    return computeState(mood, recent)
  }, [mood])

  useEffect(() => {
    const picked = pickMessage(state, messageIndexRef.current)
    messageIndexRef.current = picked.index
    setMessage(picked.text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, bump])

  function handleMoodSelect(value) {
    setMood(value)
    saveCheckin(value)
    setBump((b) => b + 1)
    setNudge(null)
    setActiveAction(null)
  }

  function handleCareAction(action) {
    setActiveAction(action.id)
    setNudge(action.nudge)
    setBump((b) => b + 1)
    window.setTimeout(() => setActiveAction(null), 900)
  }

  function toggleTheme() {
    setThemeState((t) => {
      if (t === 'system') return 'dark'
      if (t === 'dark') return 'light'
      return 'system'
    })
  }

  return (
    <div className="app">
      <button
        type="button"
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label="Toggle light/dark mode"
        title={`Theme: ${theme}`}
      >
        {theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '🌗'}
      </button>

      <main className="app-main">
        <Creature3D state={state} bump={bump} />

        <p className="creature-message">{greeting ?? message}</p>

        {nudge && <p className="care-nudge">{nudge}</p>}

        <MoodCheckIn onSelect={handleMoodSelect} selectedValue={mood} />

        <CareActions onAction={handleCareAction} activeAction={activeAction} />
      </main>

      <ResourcesFooter />
    </div>
  )
}
