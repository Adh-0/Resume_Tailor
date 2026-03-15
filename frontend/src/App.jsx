import { useRef, useState } from 'react'
import Header from './components/Header'
import FileUpload from './components/FileUpload'
import AgentPipeline from './components/AgentPipeline'
import MatchScore from './components/MatchScore'
import DiffViewer from './components/DiffViewer'

const NODES = ['extractor', 'auditor', 'copywriter', 'factchecker']

export default function App() {
  const [file, setFile]               = useState(null)
  const [jd, setJd]                   = useState('')
  const [status, setStatus]           = useState('idle')   // idle | streaming | done | error
  const [completedNodes, setCompleted] = useState([])
  const [activeNode, setActive]        = useState(null)
  const [result, setResult]           = useState(null)
  const [error, setError]             = useState(null)
  const abortRef = useRef(null)

  const canSubmit = file && jd.trim().length > 20 && status !== 'streaming'
  const isActive  = status === 'streaming' || status === 'done'

  async function handleSubmit() {
    if (!canSubmit) return
    setStatus('streaming')
    setCompleted([])
    setActive('extractor')
    setResult(null)
    setError(null)

    const body = new FormData()
    body.append('file', file)
    body.append('job_description', jd)

    const ctrl = new AbortController()
    abortRef.current = ctrl

    try {
      const res = await fetch('/api/tailor', { method: 'POST', body, signal: ctrl.signal })
      if (!res.ok) {
        const e = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
        throw new Error(e.detail || 'Request failed')
      }

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let   buf     = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop()  // hold incomplete line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const data = JSON.parse(line.slice(6))

            if (data.event === 'done') {
              setResult(data.result)
              setActive(null)
              setStatus('done')
            } else if (data.event === 'error') {
              throw new Error(data.detail)
            } else if (data.node) {
              setCompleted(prev => [...prev, data.node])
              const next = NODES[NODES.indexOf(data.node) + 1]
              setActive(next ?? null)
            }
          } catch {
            // skip malformed SSE lines
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message)
        setStatus('error')
      }
    }
  }

  function handleReset() {
    abortRef.current?.abort()
    setStatus('idle')
    setCompleted([])
    setActive(null)
    setResult(null)
    setError(null)
    setFile(null)
    setJd('')
  }

  return (
    <div className="h-screen flex flex-col bg-canvas overflow-hidden">
      <Header onNew={handleReset} showNew={status === 'done'} />

      <div className="flex flex-1 min-h-0">
        {/* ── Left control panel ── */}
        <aside className="w-96 flex-shrink-0 border-r border-line flex flex-col overflow-y-auto">
          <div className="p-6 flex flex-col gap-5">

            <FileUpload file={file} onChange={setFile} disabled={status === 'streaming'} />

            {/* Job description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-medium text-ink-3 uppercase tracking-widest">
                Job Description
              </label>
              <textarea
                value={jd}
                onChange={e => setJd(e.target.value)}
                disabled={status === 'streaming'}
                placeholder="Paste the full job description…"
                rows={11}
                className="
                  w-full bg-canvas border border-line rounded-lg
                  px-3 py-2.5 text-sm text-ink placeholder-ink-muted
                  resize-none focus:outline-none focus:border-amber-border
                  transition-colors disabled:opacity-40
                "
              />
              <span className="text-[11px] text-ink-muted self-end">{jd.length} chars</span>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="
                w-full py-2.5 rounded-lg text-sm font-semibold tracking-wide
                transition-all duration-150
                bg-amber text-canvas
                hover:brightness-110 active:scale-[0.985]
                disabled:opacity-30 disabled:cursor-not-allowed
              "
            >
              {status === 'streaming' ? 'Analysing…' : 'Tailor Resume →'}
            </button>
          </div>

          {/* Pipeline + stats — revealed during/after processing */}
          {isActive && (
            <div className="px-6 pb-6 flex flex-col gap-5 border-t border-line pt-5">
              <AgentPipeline
                nodes={NODES}
                completed={completedNodes}
                active={activeNode}
                iterationCount={result?.iteration_count ?? 0}
              />

              {status === 'done' && result && (
                <MatchScore
                  score={result.match_score}
                  missing={result.missing_skills}
                  yoe={result.exact_yoe}
                />
              )}
            </div>
          )}

          {status === 'error' && (
            <div className="mx-6 mb-6 p-4 rounded-lg border border-removed-border bg-removed-bg">
              <p className="text-xs font-semibold text-removed">Analysis failed</p>
              <p className="text-xs text-ink-3 mt-1 leading-relaxed">{error}</p>
              <button
                onClick={handleReset}
                className="mt-3 text-xs text-ink-2 hover:text-ink underline transition-colors"
              >
                Try again
              </button>
            </div>
          )}
        </aside>

        {/* ── Right results panel ── */}
        <main className="flex-1 overflow-y-auto">
          {status === 'idle'      && <EmptyState />}
          {status === 'streaming' && <StreamingState completed={completedNodes} />}
          {status === 'done'      && result && <DiffViewer result={result} />}
          {status === 'error'     && <ErrorState error={error} />}
        </main>
      </div>
    </div>
  )
}

/* ── Idle empty state ───────────────────────────────── */
function EmptyState() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 px-16 select-none">
      {/* Visual suggestion of a before/after diff */}
      <div className="w-full max-w-sm flex flex-col gap-2 opacity-30">
        {[
          { w: 'w-full', col: 'bg-ink-muted' },
          { w: 'w-4/5',  col: 'bg-ink-muted' },
          { w: 'w-full', col: 'bg-added/60'  },
          { w: 'w-11/12',col: 'bg-added/60'  },
          { w: 'w-3/5',  col: 'bg-added/60'  },
        ].map((r, i) => (
          <div key={i} className={`h-2 ${r.w} ${r.col} rounded-full`} />
        ))}
      </div>
      <div className="text-center">
        <p className="text-sm text-ink-2">Upload your résumé and paste a job description</p>
        <p className="text-xs text-ink-3 mt-1">Rewritten bullets appear here after analysis</p>
      </div>
    </div>
  )
}

/* ── Streaming in-progress state ───────────────────── */
const NODE_LABELS = {
  extractor:   'Parsing résumé…',
  auditor:     'Auditing skill gaps…',
  copywriter:  'Rewriting bullets…',
  factchecker: 'Checking for hallucinations…',
}

function StreamingState({ completed }) {
  const last  = completed[completed.length - 1]
  const next  = NODES[NODES.indexOf(last) + 1]
  const label = NODE_LABELS[next ?? last] ?? 'Working…'

  return (
    <div className="h-full flex flex-col items-center justify-center gap-4">
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-amber animate-bounce-dot"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </div>
      <p className="text-sm text-ink-2">{label}</p>
    </div>
  )
}

/* ── Error state ────────────────────────────────────── */
function ErrorState({ error }) {
  return (
    <div className="h-full flex items-center justify-center px-12">
      <p className="text-sm text-removed text-center">{error}</p>
    </div>
  )
}
