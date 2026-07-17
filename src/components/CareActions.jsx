const ACTIONS = [
  { id: 'feed', label: 'Feed', icon: '🍙', nudge: 'Maybe grab a glass of water too?' },
  { id: 'rest', label: 'Rest', icon: '🌙', nudge: 'A slow breath or two, if you like.' },
  { id: 'pet', label: 'Pet', icon: '🤍', nudge: "You're doing okay." },
]

export default function CareActions({ onAction, activeAction }) {
  return (
    <div className="care-actions">
      {ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          className={`care-button${activeAction === action.id ? ' active' : ''}`}
          onClick={() => onAction(action)}
        >
          <span className="care-icon" aria-hidden="true">
            {action.icon}
          </span>
          <span className="care-label">{action.label}</span>
        </button>
      ))}
    </div>
  )
}

export { ACTIONS }
