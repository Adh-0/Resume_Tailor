export default function Header({ onNew, showNew }) {
  return (
    <header className="h-14 flex-shrink-0 flex items-center justify-between px-6 border-b border-line">
      <div className="flex items-center gap-2.5">
        {/* Amber mark */}
        <span className="w-5 h-5 rounded flex items-center justify-center bg-amber-dim border border-amber-border">
          <svg className="w-3 h-3 text-amber" viewBox="0 0 12 12" fill="currentColor">
            <path d="M6 1L7.5 4.5H11L8 6.5L9.5 10L6 8L2.5 10L4 6.5L1 4.5H4.5L6 1Z"/>
          </svg>
        </span>
        <span className="font-serif text-lg text-ink leading-none tracking-tight">
          Resume Tailor
        </span>
      </div>

      {showNew && (
        <button
          onClick={onNew}
          className="
            text-xs font-medium text-ink-2 px-3 py-1.5 rounded-md
            border border-line hover:border-line-strong hover:text-ink
            transition-all duration-150
          "
        >
          + New Analysis
        </button>
      )}
    </header>
  )
}
