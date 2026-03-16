import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useDrives } from '../context/DrivesContext'
import DriveCard from '../components/DriveCard'
import ScanResults from '../components/ScanResults'
import CarbonSummary from '../components/CarbonSummary'
import DriveSearch from '../components/DriveSearch'
import { Cloud, Plus, Leaf, LogOut, Menu, X } from 'lucide-react'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const { drives, loadingDrives, connectDrive } = useDrives()
  const [scanResults, setScanResults] = useState(null)
  const [scanning, setScanning] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const totalCarbon = scanResults
    ? scanResults.reduce((sum, r) => sum + (r?.carbonKg || 0), 0)
    : null

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs font-semibold text-white/60 uppercase tracking-widest">Drives</p>
        <button
          onClick={connectDrive}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white text-xs font-medium transition-all hover:scale-105"
        >
          <Plus className="w-3 h-3" />
          Add
        </button>
      </div>

      {loadingDrives ? (
        <div className="space-y-2">
          {[1, 2].map(i => <div key={i} className="rounded-xl bg-white/3 animate-pulse h-16" />)}
        </div>
      ) : drives.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-8">
          <div className="w-10 h-10 rounded-xl bg-[#3db274]/10 flex items-center justify-center mb-3">
            <Cloud className="w-5 h-5 text-[#3db274]/40" />
          </div>
          <p className="text-white/25 text-xs leading-relaxed mb-3">Connect a Google Drive to get started</p>
          <button onClick={connectDrive}
            className="px-3 py-1.5 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white text-xs transition-all">
            Connect Drive
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {drives.map((drive, i) => (
            <motion.div
              key={drive.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <DriveCard
                drive={drive}
                scanning={scanning === drive.id}
                compact={true}
                onScanComplete={(result) => {
                  setScanning(null)
                  setScanResults(prev => {
                    const filtered = (prev || []).filter(r => r.driveId !== drive.id)
                    if (!result) return filtered
                    return [...filtered, { driveId: drive.id, ...result }]
                  })
                  setSidebarOpen(false)
                }}
                onScanStart={() => setScanning(drive.id)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </>
  )

  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] text-white flex flex-col" style={{ fontFamily: 'SFProDisplay, sans-serif' }}>

      {/* Top Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full border-b border-white/5 backdrop-blur-sm bg-[#0a0f0d]/90 sticky top-0 z-50"
      >
        <div className="w-full px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-white/40 hover:text-white transition-colors p-1 -ml-1"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img src="/logo.png" alt="DriveAudit" className="h-9 w-auto" />
            <span className="text-xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
          </div>
          <div className="flex items-center gap-4">
            {totalCarbon !== null && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#3db274]/10 border border-[#3db274]/20 rounded-full">
                <Leaf className="w-3.5 h-3.5 text-[#3db274]" />
                <span className="text-xs text-[#3db274] font-medium">{(totalCarbon * 1000).toFixed(0)}g CO₂/yr</span>
              </div>
            )}
            <span className="text-sm text-white/30 hidden md:block">{user?.email}</span>
            <button onClick={signOut} className="text-white/30 hover:text-white/60 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.nav>

      <div className="flex flex-1">

        {/* Desktop sidebar — hidden on mobile */}
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="hidden md:flex w-64 shrink-0 border-r border-white/5 flex-col px-4 py-6 sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto"
        >
          <SidebarContent />
        </motion.aside>

        {/* Mobile sidebar — drawer overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/60 z-40 md:hidden"
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="fixed top-0 left-0 h-full w-72 bg-[#0a0f0d] border-r border-white/8 z-50 flex flex-col px-5 py-6 md:hidden"
              >
                {/* Drawer header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <img src="/logo.png" alt="DriveAudit" className="h-8 w-auto" />
                    <span className="text-lg font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
                  </div>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="text-white/30 hover:text-white transition-colors p-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <SidebarContent />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 min-w-0 px-4 md:px-8 py-6 md:py-8">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <CarbonSummary carbonKg={totalCarbon || 0} drives={scanResults} compact={true} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <DriveSearch results={scanResults} drives={drives} />
            </motion.div>
          </div>

          {scanResults && scanResults.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <ScanResults results={scanResults} drives={drives} />
            </motion.div>
          )}

          {!scanResults && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-white/5 bg-white/2 p-16 text-center"
            >
              <div className="text-4xl mb-4 opacity-10">◈</div>
              <p className="text-white/20 text-sm">
                Scan a drive from the {' '}
                <button onClick={() => setSidebarOpen(true)} className="text-[#3db274]/60 hover:text-[#3db274] transition-colors md:hidden">
                  menu
                </button>
                <span className="hidden md:inline">sidebar</span>
                {' '} to see results here
              </p>
            </motion.div>
          )}

        </main>
      </div>
    </div>
  )
}
