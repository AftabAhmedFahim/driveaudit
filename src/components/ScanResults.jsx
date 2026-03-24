import { useState } from 'react'
import { formatBytes, formatCO2, calculateCarbonKg } from '../lib/carbon'
import { trashFile, findCrossDriveDuplicates, canTrashFile } from '../lib/drive'
import { useDrives } from '../context/DrivesContext'

const TABS = ['Cross-drive dupes', 'Duplicates', 'Old files', 'Large files']

export default function ScanResults({ results, drives }) {
  const [activeTab, setActiveTab] = useState('Cross-drive dupes')
  const [trashing, setTrashing] = useState(new Set())
  const [trashed, setTrashed] = useState(new Set())
  const [trashErrors, setTrashErrors] = useState({}) // fileId → error message
  const { refreshDriveToken } = useDrives()

  const crossDriveDuplicates = findCrossDriveDuplicates(results)
  const crossDriveSavings = crossDriveDuplicates.reduce((s, g) => s + g.reclaimableBytes, 0)

  const allDuplicateGroups = results.flatMap(r =>
    (r.analysis?.duplicateGroups || []).map(group => ({
      group, driveId: r.driveId, accountEmail: r.accountEmail,
    }))
  )
  const allOldFiles = results.flatMap(r =>
    (r.analysis?.oldFiles || []).map(f => ({ ...f, driveId: r.driveId, accountEmail: r.accountEmail }))
  )
  const allLargeFiles = results.flatMap(r =>
    (r.analysis?.largeFiles || []).map(f => ({ ...f, driveId: r.driveId, accountEmail: r.accountEmail }))
  )

  // Always get a fresh token — refresh if expired or within 2 minutes of expiry.
  // This prevents stale tokens from causing silent trash failures.
  const getFreshToken = async (driveId) => {
    const drive = drives.find(d => d.id === driveId)
    if (!drive) throw new Error('Drive not found — try reconnecting it.')

    const expiresAt = new Date(drive.expires_at)
    const twoMinutesFromNow = new Date(Date.now() + 2 * 60 * 1000)

    // Refresh proactively if token expires within 2 minutes
    if (expiresAt <= twoMinutesFromNow) {
      return refreshDriveToken(drive)
    }

    return drive.access_token
  }

  const handleTrash = async (fileId, driveId) => {
    setTrashing(prev => new Set([...prev, fileId]))
    setTrashErrors(prev => { const e = { ...prev }; delete e[fileId]; return e })

    try {
      const token = await getFreshToken(driveId)
      await trashFile(token, fileId)
      setTrashed(prev => new Set([...prev, fileId]))
    } catch (err) {
      // Show the error inline next to the file row instead of swallowing it
      const message = err?.message || 'Failed to trash. Try again.'
      setTrashErrors(prev => ({ ...prev, [fileId]: message }))
      console.error('Trash failed:', err)
    } finally {
      setTrashing(prev => { const s = new Set(prev); s.delete(fileId); return s })
    }
  }

  const counts = {
    'Cross-drive dupes': crossDriveDuplicates.reduce((s, g) => s + g.files.length - 1, 0),
    'Duplicates': allDuplicateGroups.reduce((s, g) => s + g.group.length - 1, 0),
    'Old files': allOldFiles.length,
    'Large files': allLargeFiles.length,
  }

  return (
    <div className="rounded-2xl bg-white/2 border border-white/5 overflow-hidden">

      {crossDriveSavings > 0 && (
        <div className="px-4 sm:px-6 py-3 bg-[#3db274]/8 border-b border-[#3db274]/15 flex items-start sm:items-center flex-wrap gap-2 sm:gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-[#3db274] animate-pulse shrink-0" />
          <p className="text-xs sm:text-sm text-[#3db274]/80">
            <span className="font-medium text-white">Cross-drive scan found </span>
            {formatBytes(crossDriveSavings)} reclaimable across your accounts.
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-white/5 overflow-x-auto scrollbar-hide">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 sm:px-6 py-3 sm:py-3.5 text-sm font-medium transition-colors relative whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab ? 'text-white' : 'text-white/25 hover:text-white/50'
            }`}>
            {tab === 'Cross-drive dupes' && <span className="text-[#3db274]/60 text-xs">⬡</span>}
            {tab}
            {counts[tab] > 0 && (
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                activeTab === tab ? 'bg-[#3db274]/20 text-[#3db274]' : 'bg-white/5 text-white/25'
              }`}>
                {counts[tab]}
              </span>
            )}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3db274] rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="max-h-[70vh] lg:max-h-[520px] overflow-y-auto scrollbar-hide">

        {activeTab === 'Cross-drive dupes' && (
          results.length < 2 ? (
            <Empty text="Scan at least 2 drives to detect cross-account duplicates" sub="Connect another Drive and scan it" />
          ) : crossDriveDuplicates.length === 0 ? (
            <Empty text="No duplicate files found across your drives" icon="✓" />
          ) : (
            <div className="p-4 space-y-4">
              {crossDriveDuplicates.map((group, gi) => (
                <div key={gi} className="border border-white/5 rounded-xl overflow-hidden">
                  <div className="px-4 sm:px-5 py-2.5 bg-white/2 flex items-start sm:items-center justify-between gap-2">
                    <span className="text-xs text-white/30">
                      {group.files.length} copies across {new Set(group.files.map(f => f.driveId)).size} drives
                    </span>
                    <span className="text-xs text-amber-400 font-mono">{formatBytes(group.reclaimableBytes)} reclaimable</span>
                  </div>
                  {group.files
                    .sort((a, b) => new Date(b.modifiedTime) - new Date(a.modifiedTime))
                    .map((file, fi) => (
                      <div key={file.id}>
                        {fi === 0 && <div className="px-4 sm:px-5 pt-2"><span className="text-xs text-[#3db274]/60">Keep (most recent)</span></div>}
                        <FileRow file={file}
                          badge={fi === 0 ? 'Keep' : 'Duplicate'}
                          badgeColor={fi === 0 ? 'bg-[#3db274]/10 text-[#3db274]/70' : 'bg-red-500/15 text-red-400'}
                          isTrashed={trashed.has(file.id)}
                          isTrashing={trashing.has(file.id)}
                          trashError={trashErrors[file.id]}
                          onTrash={() => handleTrash(file.id, file.driveId)} />
                      </div>
                    ))}
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'Duplicates' && (
          allDuplicateGroups.length === 0 ? <Empty text="No duplicates found within individual drives" /> :
          <div className="p-4 space-y-4">
            {allDuplicateGroups.map(({ group, driveId, accountEmail }, gi) => (
              <div key={gi} className="border border-white/5 rounded-xl overflow-hidden">
                <div className="px-4 sm:px-5 py-2 bg-white/2">
                  <span className="text-xs text-white/25">{group.length} copies · {accountEmail}</span>
                </div>
                {group.slice(1).map(f => (
                  <FileRow key={f.id} file={{ ...f, driveId, accountEmail }} badge="Duplicate" badgeColor="bg-red-500/15 text-red-400"
                    isTrashed={trashed.has(f.id)} isTrashing={trashing.has(f.id)}
                    trashError={trashErrors[f.id]}
                    onTrash={() => handleTrash(f.id, driveId)} />
                ))}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Old files' && (
          allOldFiles.length === 0 ? <Empty text="No files older than 2 years found" /> :
          <div className="divide-y divide-white/3">
            {allOldFiles.map(f => <FileRow key={f.id} file={f} badge="2+ yrs" badgeColor="bg-amber-500/15 text-amber-400"
              isTrashed={trashed.has(f.id)} isTrashing={trashing.has(f.id)}
              trashError={trashErrors[f.id]}
              onTrash={() => handleTrash(f.id, f.driveId)} />)}
          </div>
        )}

        {activeTab === 'Large files' && (
          allLargeFiles.length === 0 ? <Empty text="No unusually large files found" /> :
          <div className="divide-y divide-white/3">
            {allLargeFiles.map(f => <FileRow key={f.id} file={f} badge="Large" badgeColor="bg-blue-500/15 text-blue-400"
              isTrashed={trashed.has(f.id)} isTrashing={trashing.has(f.id)}
              trashError={trashErrors[f.id]}
              onTrash={() => handleTrash(f.id, f.driveId)} />)}
          </div>
        )}

      </div>
    </div>
  )
}

function FileRow({ file, badge, badgeColor, isTrashed, isTrashing, trashError, onTrash }) {
  const sizeBytes = parseInt(file.size || 0)
  const canTrash = canTrashFile(file)
  return (
    <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 py-3 px-4 sm:px-5 transition-all ${isTrashed ? 'opacity-30' : 'hover:bg-white/2'}`}>
      <div className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap shrink-0 ${badgeColor}`}>{badge}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs sm:text-sm text-white/75 truncate">{file.name}</p>
        <p className="text-xs text-white/20 font-mono mt-0.5 truncate">{file.accountEmail}</p>
        {trashError && (
          <p className="text-xs text-red-400/80 mt-0.5 truncate">{trashError}</p>
        )}
        {!canTrash && !trashError && (
          <p className="text-xs text-amber-300/80 mt-0.5 truncate">No permission to move this file to trash.</p>
        )}
      </div>
      <div className="text-left sm:text-right shrink-0">
        <div className="text-xs font-mono text-white/50">{formatBytes(sizeBytes)}</div>
        <div className="text-xs text-[#3db274]/60">{formatCO2(calculateCarbonKg(sizeBytes))}/yr</div>
      </div>
      {!isTrashed ? (
        canTrash ? (
          <button disabled={isTrashing} onClick={onTrash}
            className="text-xs px-3 py-1.5 rounded-lg border border-red-500/25 text-red-400/80 hover:bg-red-500/10 transition-colors disabled:opacity-50 shrink-0 self-start sm:self-auto">
            {isTrashing ? '…' : trashError ? 'Retry' : 'Trash'}
          </button>
        ) : (
          <span className="text-xs text-amber-300/70 shrink-0 self-start sm:self-auto">No access</span>
        )
      ) : (
        <span className="text-xs text-white/20 shrink-0">Trashed ✓</span>
      )}
    </div>
  )
}

function Empty({ text, sub, icon }) {
  return (
    <div className="py-10 sm:py-16 px-4 text-center">
      {icon && <div className="text-2xl mb-3 opacity-15">{icon}</div>}
      <p className="text-white/20 text-sm">{text}</p>
      {sub && <p className="text-white/10 text-xs mt-1">{sub}</p>}
    </div>
  )
}
