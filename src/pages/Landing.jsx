import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Leaf, Search, Copy, Clock, HardDrive, Users, Globe, Zap, TrendingDown } from 'lucide-react'

const features = [
  { icon: Users, title: 'Multi-account scanning', desc: 'Connect unlimited Google Drive accounts and scan them all in one unified view.' },
  { icon: Copy, title: 'Cross-drive duplicates', desc: 'Find identical files spread across different accounts using MD5 fingerprinting.' },
  { icon: Leaf, title: 'Carbon footprint', desc: 'See the real CO₂ cost of your digital clutter translated into km driven and Netflix hours.' },
  { icon: Search, title: 'Search across drives', desc: 'One search bar finds any file across all your connected Google Drive accounts instantly.' },
]

const extras = [
  { icon: Clock, title: 'Find old files', desc: "Identify files you haven't touched in years. Archive or delete them with confidence." },
  { icon: HardDrive, title: 'Large file detection', desc: 'Quickly spot files taking up the most space and decide what to keep or trash.' },
  { icon: TrendingDown, title: 'One-click cleanup', desc: 'Select files and trash them instantly — no need to switch between multiple Drive accounts.' },
]

const stats = [
  { value: '2.5M', label: 'tonnes CO₂ from cloud storage yearly' },
  { value: '68%', label: 'of cloud files never accessed again' },
  { value: '$0.023', label: 'per GB/month wasted on digital clutter' },
  { value: '100%', label: 'free to get started' },
]

export default function Landing() {
  const { user } = useAuth()
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    const introTimer = window.setTimeout(() => setShowIntro(false), 1700)
    return () => window.clearTimeout(introTimer)
  }, [])

  useEffect(() => {
    document.body.style.overflowY = showIntro ? 'hidden' : ''
    return () => {
      document.body.style.overflowY = ''
    }
  }, [showIntro])

  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] text-white overflow-x-hidden" style={{ fontFamily: 'SFProDisplay, sans-serif' }}>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ y: '-100%', transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } }}
            className="fixed inset-0 z-[100] bg-[#0a0f0d] flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3"
            >
              <img src="/logo.png" alt="DriveAudit" className="h-14 w-auto" />
              <span className="text-4xl sm:text-5xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>
                DriveAudit
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={showIntro ? { opacity: 0, y: 40 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={showIntro ? 'pointer-events-none select-none' : ''}
      >

      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full border-b border-white/5 backdrop-blur-sm bg-[#0a0f0d]/80 sticky top-0 z-50"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-col items-start gap-1">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="DriveAudit" className="h-8 w-auto" />
              <span className="text-xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
            </div>
            <div className="flex items-center gap-1.5 pl-0.5">
              <span className="text-sm text-white/40">Developed by</span>
              <a href="https://github.com/aftabahmedfahim" target="_blank" rel="noopener noreferrer"
                className="text-sm text-[#3db274] hover:text-[#4dc785] transition-colors font-medium">
                Aftab Ahmed Fahim
              </a>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
            {user ? (
              <Link to="/dashboard" className="px-4 sm:px-5 py-2 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white text-xs sm:text-sm font-medium transition-all hover:scale-105">
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-xs sm:text-sm text-white/50 hover:text-white transition-colors px-3 py-2">Sign in</Link>
                <Link to="/signup" className="px-4 sm:px-5 py-2 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white text-xs sm:text-sm font-medium transition-all hover:scale-105">
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.nav>

      <section className="w-full px-4 sm:px-6 lg:px-10 pt-16 sm:pt-24 lg:pt-28 pb-16 sm:pb-20 lg:pb-24 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-4xl sm:text-6xl lg:text-8xl font-bold leading-tight mb-6"
          style={{ fontFamily: 'Sreda, sans-serif' }}
        >
          Clean drives,<br />
          <span className="text-[#3db274]">clear conscience.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-base sm:text-lg text-white/40 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed"
        >
          Connect all your Google Drive accounts. Find duplicates across every one.
          See the real CO₂ cost of your digital clutter — and delete it in one click.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex items-center justify-center gap-4 flex-wrap"
        >
          <Link to="/signup" className="w-full sm:w-auto justify-center flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white font-medium transition-all hover:scale-105 shadow-lg shadow-[#3db274]/20">
            <Zap className="w-4 h-4" />
            Audit your drives free
          </Link>
          <Link to="/login" className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5 text-white/70 font-medium transition-all">
            Sign in
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 sm:mt-16 lg:mt-20 max-w-5xl mx-auto"
        >
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
              className="p-5 rounded-2xl bg-white/3 border border-white/5"
            >
              <div className="text-3xl font-bold text-[#3db274] mb-1" style={{ fontFamily: 'Sreda, sans-serif' }}>{s.value}</div>
              <div className="text-xs text-white/30 leading-relaxed">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>
            Powerful features for cloud hygiene
          </h2>
          <p className="text-white/40">Everything you need to take control of your storage</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className="p-6 rounded-2xl bg-white/3 border border-white/5 hover:border-[#3db274]/30 transition-all group"
            >
              <div className="w-11 h-11 rounded-xl bg-[#3db274]/10 flex items-center justify-center text-[#3db274] mb-4 group-hover:bg-[#3db274]/20 transition-colors">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-2 text-sm">{f.title}</h3>
              <p className="text-xs text-white/40 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {extras.map((e, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="p-6 sm:p-8 rounded-2xl bg-white/3 border border-white/5 hover:border-[#3db274]/20 transition-all"
            >
              <e.icon className="w-10 h-10 text-[#3db274] mb-4" />
              <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>{e.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{e.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="w-full rounded-3xl bg-gradient-to-br from-[#3db274]/15 to-[#2d8a5a]/5 border border-[#3db274]/20 p-6 sm:p-10 lg:p-14 text-center"
        >
          <Globe className="w-14 h-14 mx-auto mb-6 text-[#3db274] opacity-80" />
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ fontFamily: 'Sreda, sans-serif' }}>
            Ready to make an impact?
          </h2>
          <p className="text-white/40 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Join users reducing their digital carbon footprint while reclaiming storage space.
          </p>
          <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#3db274] hover:bg-[#2d8a5a] text-white font-semibold transition-all hover:scale-105 shadow-lg shadow-[#3db274]/20">
            <Zap className="w-4 h-4" />
            Get started free
          </Link>
        </motion.div>
      </section>

      <footer className="w-full border-t border-white/5 mt-10">
        <div className="w-full px-10 py-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="DriveAudit" className="h-8 w-auto" />
            <span className="text-xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-xs text-white/30 hover:text-white/60 transition-colors">
              Privacy Policy
            </Link>
            <p className="text-xs text-white/20">© 2026 DriveAudit</p>
          </div>
        </div>
      </footer>
      </motion.div>

    </div>
  )
}
