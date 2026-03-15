import { useState } from 'react'

export default function DiffViewer({ result }) {
  const { parsed_resume_json, draft_bullets } = result
  const jobs = parsed_resume_json?.jobs ?? []

  // Match job entries to their rewritten bullets (case-insensitive title match)
  const sections = jobs
    .map(job => {
      const key = Object.keys(draft_bullets ?? {}).find(
        k => k.toLowerCase() === job.title.toLowerCase()
      )
      return { job, rewritten: key ? draft_bullets[key] : null }
    })
    .filter(s => s.rewritten)

  // Any draft_bullets keys not matched to a parsed job
  const matchedTitles = new Set(sections.map(s => s.job.title.toLowerCase()))
  const extras = Object.entries(draft_bullets ?? {}).filter(
    ([k]) => !matchedTitles.has(k.toLowerCase())
  )

  if (sections.length === 0 && extras.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-sm text-ink-3">No rewritten bullets returned.</p>
      </div>
    )
  }

  return (
    <div className="p-8 flex flex-col gap-8 max-w-5xl">
      {sections.map(({ job, rewritten }) => (
        <JobSection
          key={`${job.title}-${job.company}`}
          title={job.title}
          company={job.company}
          start={job.start_date}
          end={job.end_date}
          original={job.bullets}
          rewritten={rewritten}
        />
      ))}

      {extras.map(([title, bullets]) => (
        <JobSection
          key={title}
          title={title}
          company=""
          start=""
          end=""
          original={[]}
          rewritten={bullets}
        />
      ))}
    </div>
  )
}

function JobSection({ title, company, start, end, original, rewritten }) {
  const [copied, setCopied] = useState(false)

  function copyRewritten() {
    const text = rewritten.map(b => `• ${b}`).join('\n')
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const dateRange = [start, end].filter(Boolean).join(' — ')

  return (
    <section className="flex flex-col gap-4">
      {/* Section header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-ink leading-tight">{title}</h2>
          {company && (
            <p className="text-xs text-ink-2 mt-0.5">
              {company}{dateRange ? ` · ${dateRange}` : ''}
            </p>
          )}
        </div>
        <button
          onClick={copyRewritten}
          className="
            flex-shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-md
            border border-line text-ink-3
            hover:border-line-strong hover:text-ink transition-all
          "
        >
          {copied ? '✓ Copied' : 'Copy rewritten'}
        </button>
      </div>

      <div className="h-px bg-line" />

      {/* Two-column diff */}
      <div className="grid grid-cols-2 gap-4">
        {/* Before */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-semibold text-ink-3 uppercase tracking-widest">
            Before
          </span>
          {original.length > 0
            ? original.map((b, i) => (
                <BulletCard key={i} text={b} variant="before" />
              ))
            : <p className="text-xs text-ink-muted italic">Not available</p>
          }
        </div>

        {/* After */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-semibold text-added uppercase tracking-widest">
            After
          </span>
          {rewritten.map((b, i) => (
            <BulletCard key={i} text={b} variant="after" />
          ))}
        </div>
      </div>
    </section>
  )
}

function BulletCard({ text, variant }) {
  const isAfter = variant === 'after'
  return (
    <div
      className={`
        px-3 py-2.5 rounded-lg border text-sm leading-relaxed
        ${isAfter
          ? 'bg-added-bg border-added-border text-ink'
          : 'bg-s2 border-line text-ink-2'
        }
      `}
    >
      <span className={`mr-1.5 ${isAfter ? 'text-added' : 'text-ink-muted'}`}>•</span>
      {text}
    </div>
  )
}
