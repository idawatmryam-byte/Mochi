import { MOODS } from '../lib/creature.js'

export default function MoodCheckIn({ onSelect, selectedValue }) {
  return (
    <div className="mood-checkin" role="group" aria-label="How are you feeling?">
      {MOODS.map((mood) => (
        <button
          key={mood.value}
          type="button"
          className={`mood-button${selectedValue === mood.value ? ' selected' : ''}`}
          onClick={() => onSelect(mood.value)}
          aria-label={mood.label}
          aria-pressed={selectedValue === mood.value}
        >
          <span aria-hidden="true">{mood.emoji}</span>
        </button>
      ))}
    </div>
  )
}
