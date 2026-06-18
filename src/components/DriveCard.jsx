import { useState } from 'react'
import { motion } from 'framer-motion'
import { useDrives } from '../context/DrivesContext'
import { fetchAllFileMetadata, fetchDriveUserInfo, analyzeFiles } from '../lib/drive'
import { calculateCarbonKg, formatBytes } from '../lib/carbon'
import { Cloud, X, ScanLine } from 'lucide-react'

export default function DriveCard({ drive, scanning, onScanStart, onScanComplete, compact = false }) {
  const { disconnectDrive, refreshDriveToken } = useDrives()
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const [quota, setQuota] = useState(null)
  const [scanned, setScanned] = useState(false)

  const runScan = async () => {
    setError('')
    onScanStart()
    try {
      setProgress('Checking access…')
      let token = drive.access_token
      const expiresAt = new Date(drive.expires_at)
      if (expiresAt <= new Date()) {
        setProgress('Refreshing…')
        token = await refreshDriveToken(drive)
      }

      setProgress('Fetching files…')
      const [files, info] = await Promise.all([
        fetchAllFileMetadata(token),
        fetchDriveUserInfo(token),
      ])

      setProgress('Analysing…')
      const analysis = analyzeFiles(files)
      const totalBytes = files.reduce((s, f) => s + parseInt(f.size || 0), 0)
      const carbonKg = calculateCarbonKg(totalBytes)
      const wasteCarbon = calculateCarbonKg(analysis.totalWasteBytes)

      if (info.storageQuota) setQuota(info.storageQuota)
      setScanned(true)

      onScanComplete({
        files, analysis, totalBytes, carbonKg, wasteCarbon,
        fileCount: files.length,
        storageQuota: info.storageQuota,
        accountEmail: info.user?.emailAddress,
      })
    } catch (err) {
      setError(err.message)
      onScanComplete(null)
    }
  }

  const usedBytes = parseInt(quota?.usage || 0)
  const totalBytes = parseInt(quota?.limit || 0)
  const usedPct = totalBytes > 0 ? Math.min((usedBytes / totalBytes) * 100, 100) : 0

  if (compact) {
    return (
      <div className={`p-3 rounded-xl border transition-all group ${scanned ? 'border-brand/30 bg-brand/5' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-brand-light/10 flex items-center justify-center shrink-0">
              <Cloud className="w-3.5 h-3.5 text-brand-light" />
            </div>
            <p className="text-xs text-white/70 truncate">{drive.account_email}</p>
          </div>
          <button onClick={() => disconnectDrive(drive.id)}
            className="text-white/15 hover:text-red-400 transition-colors shrink-0 ml-1">
            <X className="w-3 h-3" />
          </button>
        </div>

        {quota && (
          <div className="mb-2">
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${usedPct}%` }} transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-brand-light to-brand-dark animate-gradient-flow-green" />
            </div>
            <p className="text-xs text-white/40 mt-1">{formatBytes(usedBytes)} used</p>
          </div>
        )}

        {error && <p className="text-red-400 text-xs mb-2 truncate">{error}</p>}

        {scanning ? (
          <div>
            <div className="h-0.5 rounded-full bg-white/5 overflow-hidden mb-1">
              <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.2, repeat: Infinity }}
                className="h-full w-1/3 bg-gradient-to-r from-transparent via-brand-light to-transparent" />
            </div>
            <p className="text-xs text-white/40">{progress}</p>
          </div>
        ) : (
          <button onClick={runScan}
            className="w-full py-1.5 rounded-lg border border-brand/20 text-brand-light text-xs hover:bg-brand/10 transition-all flex items-center justify-center gap-1.5">
            <ScanLine className="w-3 h-3" />
            {scanned ? 'Re-scan' : 'Scan'}
          </button>
        )}
      </div>
    )
  }

  return (
    <motion.div whileHover={{ y: -4 }} className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-brand/30 transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-light/10 flex items-center justify-center">
            <Cloud className="w-5 h-5 text-brand-light" />
          </div>
          <div>
            <div className="font-medium text-sm text-white">{drive.account_email}</div>
            <div className="text-xs text-white/40 mt-0.5">Google Drive</div>
          </div>
        </div>
        <button onClick={() => disconnectDrive(drive.id)}
          className="text-white/15 hover:text-red-400 transition-colors p-1">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {quota && (
        <div className="mb-4 space-y-1.5">
          <div className="flex justify-between text-xs text-white/50">
            <span>Storage</span>
            <span>{formatBytes(usedBytes)} / {formatBytes(totalBytes)}</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${usedPct}%` }} transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-gradient-to-r from-brand-light to-brand-dark animate-gradient-flow-green" />
          </div>
        </div>
      )}

      {error && <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-xl mb-3">{error}</p>}

      {scanning ? (
        <div className="space-y-2">
          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
            <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.2, repeat: Infinity }}
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-brand-light to-transparent" />
          </div>
          <p className="text-xs text-white/40">{progress}</p>
        </div>
      ) : (
        <button onClick={runScan}
          className="w-full py-2.5 rounded-xl border border-brand/20 text-brand-light text-sm hover:bg-brand/10 transition-all flex items-center justify-center gap-2">
          <ScanLine className="w-4 h-4" />
          Scan this drive
        </button>
      )}

      <div className="flex items-center gap-1.5 mt-3">
        <span className="w-1.5 h-1.5 rounded-full bg-brand" />
        <span className="text-xs text-white/40">Connected</span>
      </div>
    </motion.div>
  )
}