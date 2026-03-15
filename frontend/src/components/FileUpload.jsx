import { useRef, useState } from 'react'

export default function FileUpload({ file, onChange, disabled }) {
  const inputRef    = useRef(null)
  const [drag, setDrag] = useState(false)

  function handleFiles(files) {
    const f = files[0]
    if (f && f.type === 'application/pdf') onChange(f)
  }

  function onDrop(e) {
    e.preventDefault()
    setDrag(false)
    if (!disabled) handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-medium text-ink-3 uppercase tracking-widest">
        Résumé (PDF)
      </label>

      {file ? (
        /* File attached state */
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-added-border bg-added-bg">
          <svg className="w-4 h-4 text-added flex-shrink-0" viewBox="0 0 16 16" fill="currentColor">
            <path d="M9 1H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6L9 1Zm0 1.5L13.5 6H9V2.5Z"/>
          </svg>
          <span className="text-xs text-ink flex-1 truncate">{file.name}</span>
          {!disabled && (
            <button
              onClick={() => onChange(null)}
              className="text-ink-3 hover:text-removed transition-colors flex-shrink-0"
              aria-label="Remove file"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="currentColor">
                <path d="M7 7.707 2.854 11.854a.5.5 0 1 1-.708-.708L6.293 7 2.146 2.854a.5.5 0 1 1 .708-.708L7 6.293l4.146-4.147a.5.5 0 0 1 .708.708L7.707 7l4.147 4.146a.5.5 0 0 1-.708.708L7 7.707Z"/>
              </svg>
            </button>
          )}
        </div>
      ) : (
        /* Drop zone */
        <div
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          className={`
            flex flex-col items-center justify-center gap-2 py-7 rounded-lg border
            cursor-pointer transition-all duration-150 select-none
            ${drag
              ? 'border-amber-border bg-amber-dim'
              : 'border-dashed border-line-strong hover:border-line-strong hover:bg-s2'
            }
            ${disabled ? 'pointer-events-none opacity-40' : ''}
          `}
        >
          <svg className={`w-6 h-6 ${drag ? 'text-amber' : 'text-ink-muted'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
          <span className="text-xs text-ink-3">
            {drag ? 'Drop to upload' : 'Drop PDF or click to browse'}
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />
    </div>
  )
}
