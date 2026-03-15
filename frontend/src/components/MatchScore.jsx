export default function MatchScore({ score, missing, yoe }) {
  const band = score >= 80 ? 'high' : score >= 55 ? 'mid' : 'low'
  const color = { high: 'text-added', mid: 'text-amber', low: 'text-removed' }[band]
  const label = { high: 'Strong match', mid: 'Partial match', low: 'Weak match' }[band]

  return (
    <div className="flex flex-col gap-4">
      {/* Score row */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] font-medium text-ink-3 uppercase tracking-widest mb-1">
            Match Score
          </p>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-semibold leading-none ${color}`}>{score}</span>
            <span className="text-ink-3 text-sm">/ 100</span>
          </div>
          <p className={`text-xs mt-0.5 ${color}`}>{label}</p>
        </div>

        {yoe > 0 && (
          <div className="text-right">
            <p className="text-[11px] text-ink-3 uppercase tracking-widest">Experience</p>
            <p className="text-xl font-semibold text-ink leading-none mt-1">{yoe}</p>
            <p className="text-xs text-ink-3">years</p>
          </div>
        )}
      </div>

      {/* Score bar */}
      <div className="h-1 w-full bg-s3 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            band === 'high' ? 'bg-added' : band === 'mid' ? 'bg-amber' : 'bg-removed'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Missing skills */}
      {missing?.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-medium text-ink-3 uppercase tracking-widest">
            Gaps addressed
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missing.map(skill => (
              <span
                key={skill}
                className="text-[11px] px-2 py-0.5 rounded-md bg-removed-bg border border-removed-border text-removed"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
