/* The signature element: 4 agent nodes with a connecting track.
   Each node transitions: pending → active (amber pulse) → done (green check). */

const NODE_META = {
  extractor:   { label: 'Extract',   icon: IconExtract   },
  auditor:     { label: 'Audit',     icon: IconAudit     },
  copywriter:  { label: 'Copywrite', icon: IconCopywrite },
  factchecker: { label: 'Verify',    icon: IconVerify    },
}

export default function AgentPipeline({ nodes, completed, active, iterationCount }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-[11px] font-medium text-ink-3 uppercase tracking-widest">
        Agent Pipeline
      </span>

      <div className="flex items-center">
        {nodes.map((node, i) => {
          const isDone   = completed.includes(node)
          const isActive = active === node
          const meta     = NODE_META[node]
          const Icon     = meta.icon
          const showIter = node === 'copywriter' && iterationCount > 1

          return (
            <div key={node} className="flex items-center flex-1 min-w-0">
              {/* Node */}
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className={`
                    w-9 h-9 rounded-full flex items-center justify-center
                    border transition-all duration-300
                    ${isDone
                      ? 'bg-added-bg border-added-border text-added'
                      : isActive
                        ? 'bg-amber-dim border-amber-border text-amber animate-pulse-amber'
                        : 'bg-s2 border-line text-ink-muted'
                    }
                  `}
                >
                  {isDone
                    ? <IconCheck />
                    : <Icon />
                  }
                </div>

                <div className="flex flex-col items-center gap-0.5">
                  <span className={`text-[10px] font-medium leading-none transition-colors ${
                    isDone ? 'text-added' : isActive ? 'text-amber' : 'text-ink-muted'
                  }`}>
                    {meta.label}
                  </span>
                  {showIter && (
                    <span className="text-[9px] text-amber bg-amber-dim px-1.5 py-0.5 rounded-full leading-none">
                      ×{iterationCount}
                    </span>
                  )}
                </div>
              </div>

              {/* Connector track — not after last node */}
              {i < nodes.length - 1 && (
                <div className="flex-1 h-px mx-1 relative overflow-hidden">
                  <div className="absolute inset-0 bg-line" />
                  <div
                    className="absolute inset-y-0 left-0 bg-added transition-all duration-500"
                    style={{ width: isDone ? '100%' : '0%' }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── Icons (16×16 stroked) ────────────────────────── */
function IconExtract() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 1.5H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6L9.5 1.5Zm0 0V6H13M5.5 8.5h5M5.5 11h3" />
    </svg>
  )
}

function IconAudit() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.5}>
      <circle cx="7" cy="7" r="4.5" strokeLinecap="round" />
      <path strokeLinecap="round" d="M10.5 10.5 14 14" />
    </svg>
  )
}

function IconCopywrite() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.5 2.5a1.414 1.414 0 0 1 2 2L5 13H3v-2L11.5 2.5ZM9.5 4.5l2 2" />
    </svg>
  )
}

function IconVerify() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 1.5 9.5 3H12v2.5l1.5 1.5L12 8.5V11H9.5L8 12.5 6.5 11H4V8.5L2.5 7 4 5.5V3h2.5L8 1.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m5.5 8 2 2 3-3" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m3.5 8.5 3 3 6-6" />
    </svg>
  )
}
