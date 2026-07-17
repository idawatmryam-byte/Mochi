export const MOODS = [
  { value: 1, emoji: '😔', label: 'rough' },
  { value: 2, emoji: '😕', label: 'low' },
  { value: 3, emoji: '😐', label: 'okay' },
  { value: 4, emoji: '🙂', label: 'good' },
  { value: 5, emoji: '😄', label: 'great' },
]

export const STATES = ['happy', 'calm', 'sleepy', 'comforting', 'playful']

const MESSAGES = {
  happy: [
    "Today's looking good on you.",
    "Mochi's glad you're here.",
    "That's a nice feeling. Stay with it a while.",
  ],
  calm: [
    'Just an easy, quiet moment.',
    "Nothing to fix right now. It's okay to just be.",
    "Mochi's sitting with you.",
  ],
  sleepy: [
    "It's gotten late. Mochi's getting drowsy too.",
    'Winding down together.',
    'Rest sounds good, whenever you get there.',
  ],
  comforting: [
    "Mochi's right here. No rush to feel any different.",
    "That sounds heavy. You don't have to carry it alone right now.",
    'Whatever today was, Mochi stays close.',
  ],
  playful: [
    'Ooh, good energy! Mochi wants to bounce too.',
    "Let's enjoy this one.",
    'Mochi is doing a little wiggle for you.',
  ],
}

const GENTLE_GREETINGS = [
  'Yesterday was rough, so no pressure today.',
  "Mochi remembers yesterday was hard. Take it slow.",
  'One day at a time. Mochi is here either way.',
]

function isEvening(date = new Date()) {
  const hour = date.getHours()
  return hour >= 21 || hour < 6
}

function average(nums) {
  if (!nums.length) return null
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

/**
 * Idle state shown before any check-in happens today.
 * Time-of-day driven, per spec (sleepy in the evening).
 */
export function computeIdleState(date = new Date()) {
  return isEvening(date) ? 'sleepy' : 'calm'
}

/**
 * State after a mood check-in, combining the tapped mood with the
 * recent trend so a string of low moods biases toward comforting
 * even if today ticked up slightly.
 */
export function computeState(moodValue, recentMoods = [], date = new Date()) {
  const trend = average(recentMoods)
  const trendIsLow = trend !== null && trend <= 2.5

  if (moodValue <= 2) return 'comforting'
  if (trendIsLow && moodValue <= 3) return 'comforting'
  if (moodValue === 3) return isEvening(date) ? 'sleepy' : 'calm'
  if (moodValue === 4) return 'happy'
  return 'playful'
}

export function pickMessage(state, avoidIndex = -1) {
  const variants = MESSAGES[state] ?? MESSAGES.calm
  if (variants.length === 1) return { text: variants[0], index: 0 }
  let index = Math.floor(Math.random() * variants.length)
  if (index === avoidIndex) {
    index = (index + 1) % variants.length
  }
  return { text: variants[index], index }
}

export function pickGreeting(yesterdayMood) {
  if (yesterdayMood == null || yesterdayMood > 2) return null
  const index = Math.floor(Math.random() * GENTLE_GREETINGS.length)
  return GENTLE_GREETINGS[index]
}
