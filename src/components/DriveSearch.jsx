import { useState, useMemo } from 'react'
import { formatBytes } from '../lib/carbon'
import { trashFile } from '../lib/drive'
import { useDrives } from '../context/DrivesContext'
import { Search, X } from 'lucide-react'

export default function DriveSearch({ results, drives }) {
  const [query, setQuery] = useState('')
  const [trashing, setTrashing] = useState(new Set())
  const [trashed, setTrashed] = useState(new Set())
  const { refreshDriveToken } = useDrives()

  const matches = useMemo(() => {
    if (!query.trim() || query.length < 2) return []
    const q = query.toLowerCase()
    return (results || [])
      .flatMap(r => (r?.files || []).map(f => ({
        ...f,
        driveId: r.driveId,
        accountEmail: r.accountEmail,
      })))
      .filter(f => f.name?.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.modifiedTime) - new Date(a.modifiedTime))
      .slice(0, 50)
  }, [query, results])

  const getDriveToken = async (driveId) => {
    const drive = (drives || []).find(d => d.id === driveId)
    if (!drive) throw new Error('Drive not found')
    const expiresAt = new Date(drive.expires_at)
    if (expiresAt <= new Date()) return refreshDriveToken(drive)
    return drive.access_token
  }

  const handleTrash = async (fileId, driveId) => {
    setTrashing(prev => new Set([...prev, fileId]))
    try {
      const token = await getDriveToken(driveId)
      await trashFile(token, fileId)
      setTrashed(prev => new Set([...prev, fileId]))
    } catch (err) {
      console.error('Trash failed:', err)
    } finally {
      setTrashing(prev => { const s = new Set(prev); s.delete(fileId); return s })
    }
  }

  const hasResults = results && results.length > 0

  return (
    <div className="h-full p-4 sm:p-6 rounded-2xl bg-white/3 border border-white/5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-4 h-4 text-white/40" />
        <h2 className="text-sm font-semibold text-white/70">Search across drives</h2>
      </div>

      <div className="relative mb-4">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={hasResults ? 'Search by file name…' : 'Scan drives first to search…'}
          disabled={!hasResults}
          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/8 text-white text-sm placeholder-white/40 focus:outline-none focus:border-brand-light/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        />
        {query && (
          <button onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {!hasResults && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-white/40 text-xs text-center">Scan at least one drive<br />to enable file search</p>
        </div>
      )}

      {hasResults && query.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-white/40 text-xs text-center">Type to search across<br />all connected drives</p>
        </div>
      )}

      {hasResults && query.length === 1 && (
        <p className="text-xs text-white/40 text-center py-4">Type at least 2 characters…</p>
      )}

      {hasResults && query.length >= 2 && (
        <div className="flex-1 overflow-hidden flex flex-col">
          {matches.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-white/20 text-xs">No files found matching "{query}"</p>
            </div>
          ) : (
            <>
              <p className="text-xs text-white/40 mb-2">
                {matches.length} result{matches.length !== 1 ? 's' : ''}
                {matches.length === 50 ? ' (top 50)' : ''}
              </p>
              <div className="space-y-1 overflow-y-auto max-h-72 sm:max-h-64 scrollbar-hide">
                {matches.map(file => {
                  const isTrashed = trashed.has(file.id)
                  const isTrashing = trashing.has(file.id)
                  const modified = new Date(file.modifiedTime).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: '2-digit'
                  })

                  return (
                    <div key={`${file.driveId}-${file.id}`}
                      className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 py-2.5 px-3 rounded-xl transition-all ${isTrashed ? 'opacity-30' : 'hover:bg-white/5'}`}>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white/80 truncate">
                          <HighlightMatch text={file.name} query={query} />
                        </p>
                        <div className="flex items-center flex-wrap gap-1.5 mt-0.5">
                          <span className="text-xs text-brand-light/60 truncate max-w-[180px]">{file.accountEmail}</span>
                          <span className="text-white/10 text-xs">·</span>
                          <span className="text-xs text-white/40">{modified}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-white/50 shrink-0 self-start sm:self-auto">{formatBytes(parseInt(file.size || 0))}</span>
                      {!isTrashed ? (
                        <button disabled={isTrashing} onClick={() => handleTrash(file.id, file.driveId)}
                          className="text-xs px-2.5 py-1 rounded-lg border border-red-500/25 text-red-400/80 hover:bg-red-500/10 transition-colors disabled:opacity-50 shrink-0 self-start sm:self-auto">
                          {isTrashing ? '…' : 'Trash'}
                        </button>
                      ) : (
                        <span className="text-xs text-white/40 shrink-0">✓</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function HighlightMatch({ text, query }) {
  if (!query) return <>{text}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-brand-light font-medium">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  )
}
