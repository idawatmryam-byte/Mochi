const STORAGE_KEY = 'mochi:v1'
const MAX_HISTORY = 14

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function writeRaw(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // storage unavailable (private browsing, quota) — fail silently, app still works in-memory
  }
}

export function loadState() {
  const raw = readRaw()
  return {
    checkins: raw?.checkins ?? [],
    theme: raw?.theme ?? 'system',
    sound: raw?.sound ?? false,
  }
}

export function saveCheckin(mood, date = new Date()) {
  const state = loadState()
  const dateKey = todayKey(date)
  const withoutToday = state.checkins.filter((c) => c.date !== dateKey)
  const checkins = [...withoutToday, { date: dateKey, mood, timestamp: date.toISOString() }]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_HISTORY)
  writeRaw({ ...state, checkins })
  return checkins
}

export function getTodayCheckin(date = new Date()) {
  const state = loadState()
  const dateKey = todayKey(date)
  return state.checkins.find((c) => c.date === dateKey) ?? null
}

export function getYesterdayCheckin(date = new Date()) {
  const state = loadState()
  const yesterday = new Date(date)
  yesterday.setDate(yesterday.getDate() - 1)
  const dateKey = todayKey(yesterday)
  return state.checkins.find((c) => c.date === dateKey) ?? null
}

export function getRecentMoods(n = 3, date = new Date()) {
  const state = loadState()
  const dateKey = todayKey(date)
  return state.checkins
    .filter((c) => c.date !== dateKey)
    .slice(-n)
    .map((c) => c.mood)
}

export function setTheme(theme) {
  const state = loadState()
  writeRaw({ ...state, theme })
}

export function getTheme() {
  return loadState().theme
}

export function setSound(sound) {
  const state = loadState()
  writeRaw({ ...state, sound })
}

export function getSound() {
  return loadState().sound
}
