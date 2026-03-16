import { useEffect, useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Leaf, Search, Copy, Clock, HardDrive, Users, Globe, Zap, TrendingDown, FileText, Folder } from 'lucide-react'

// ─── Typewriter Credit ────────────────────────────────────────────────────────
const FULL_NAME  = 'Aftab Ahmed Fahim'
const TYPE_SPEED = 75   // ms per character
const DELETE_SPEED = 40
const PAUSE_FULL  = 2200 // pause when fully typed
const PAUSE_EMPTY = 600  // pause when fully deleted

function TypewriterCredit() {
  const [displayed, setDisplayed] = useState('')
  const stateRef = useRef({ phase: 'typing', index: 0 })
  const timeoutRef = useRef(null)

  useEffect(() => {
    function tick() {
      const s = stateRef.current

      if (s.phase === 'typing') {
        if (s.index < FULL_NAME.length) {
          s.index += 1
          setDisplayed(FULL_NAME.slice(0, s.index))
          timeoutRef.current = setTimeout(tick, TYPE_SPEED)
        } else {
          s.phase = 'pausing'
          timeoutRef.current = setTimeout(() => {
            s.phase = 'deleting'
            tick()
          }, PAUSE_FULL)
        }
      } else if (s.phase === 'deleting') {
        if (s.index > 0) {
          s.index -= 1
          setDisplayed(FULL_NAME.slice(0, s.index))
          timeoutRef.current = setTimeout(tick, DELETE_SPEED)
        } else {
          s.phase = 'waiting'
          timeoutRef.current = setTimeout(() => {
            s.phase = 'typing'
            tick()
          }, PAUSE_EMPTY)
        }
      }
    }

    timeoutRef.current = setTimeout(tick, TYPE_SPEED)
    return () => clearTimeout(timeoutRef.current)
  }, [])

  return (
    <a
      href="https://github.com/aftabahmedfahim"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 group"
      aria-label="Developed by Aftab Ahmed Fahim — GitHub"
    >
      <span className="text-sm text-white/30">Developed by</span>
      <span className="text-sm text-[#3db274] font-medium min-w-[1ch] group-hover:text-[#4dc785] transition-colors">
        {displayed}
        {/* blinking cursor */}
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.55, repeat: Infinity, repeatType: 'reverse' }}
          className="inline-block ml-px w-px h-3.5 bg-[#3db274] align-middle"
        />
      </span>
    </a>
  )
}

// ─── Aurora Background ────────────────────────────────────────────────────────
function AuroraBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Gradient Orbs */}
      <motion.div
        className="absolute top-0 left-1/4 w-[800px] h-[800px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
        animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.12) 0%, transparent 70%)',
          filter: 'blur(100px)',
        }}
        animate={{ x: [0, -80, 0], y: [0, 80, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-1/2 w-[700px] h-[700px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(5, 150, 105, 0.1) 0%, transparent 70%)',
          filter: 'blur(90px)',
        }}
        animate={{ x: [0, 60, 0], y: [0, -40, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
        }}
      />
    </div>
  )
}

// ─── Drive Visualization ──────────────────────────────────────────────────────
// Two drives, each with 3 evenly-spaced files.
// Duplicate pairs are connected by animated dashed lines + a travelling dot.
const ICON_SIZE = 56   // px — square icon card
const COL_GAP   = 120  // px — horizontal spacing between icons
const ROW_A_Y   = 52   // centre-Y for Drive A row  (top)
const ROW_B_Y   = 172  // centre-Y for Drive B row  (bottom)
const START_X   = 96   // centre-X of first column
// Derived centres for each card (used for SVG lines and pulse dots)
const centres = {
  // Drive A
  a1: { x: START_X,             y: ROW_A_Y },
  a2: { x: START_X + COL_GAP,   y: ROW_A_Y },
  a3: { x: START_X + COL_GAP*2, y: ROW_A_Y },
  // Drive B
  b1: { x: START_X,             y: ROW_B_Y },
  b2: { x: START_X + COL_GAP,   y: ROW_B_Y },
  b3: { x: START_X + COL_GAP*2, y: ROW_B_Y },
}

// Which pairs are duplicates (connected by animated line)
const duplicatePairs = [
  { from: centres.a1, to: centres.b1, delay: 0.9  },
  { from: centres.a3, to: centres.b3, delay: 1.1  },
]

function FileCard({ icon: Icon, isDuplicate, delay, label }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.08, y: -4 }}
      className="relative flex flex-col items-center gap-2"
    >
      <div className="relative">
        <div
          className="rounded-xl backdrop-blur-md border flex items-center justify-center shadow-lg transition-all cursor-pointer"
          style={{
            width: ICON_SIZE, height: ICON_SIZE,
            background: isDuplicate ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.07)',
            borderColor: isDuplicate ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.12)',
          }}
        >
          <Icon className="w-7 h-7 text-emerald-400" />
        </div>
        {isDuplicate && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.8, duration: 0.3, type: 'spring' }}
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-orange-500 border-2 border-[#0a0f0d] flex items-center justify-center"
          >
            <Copy className="w-2.5 h-2.5 text-white" />
          </motion.div>
        )}
      </div>
      <span className="text-[10px] text-white/30 font-medium tracking-wide">{label}</span>
    </motion.div>
  )
}

function PulseDot({ from, to, delay }) {
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_2px_rgba(16,185,129,0.6)]"
      style={{ left: from.x - 4, top: from.y - 4 }}
      animate={{ x: [0, to.x - from.x, 0], y: [0, to.y - from.y, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay, repeatDelay: 0.6 }}
    />
  )
}

function DriveVisualization() {
  // SVG viewBox dimensions — matches the layout math above
  const VW = START_X * 2 + COL_GAP * 2   // 432
  const VH = ROW_B_Y + ICON_SIZE / 2 + 40 // ~240

  const driveA = [
    { icon: FileText, isDuplicate: true,  delay: 0.1, label: 'report.pdf',  centre: centres.a1 },
    { icon: Folder,   isDuplicate: false, delay: 0.2, label: 'Projects',    centre: centres.a2 },
    { icon: FileText, isDuplicate: true,  delay: 0.3, label: 'backup.zip',  centre: centres.a3 },
  ]
  const driveB = [
    { icon: FileText, isDuplicate: true,  delay: 0.4, label: 'report.pdf',  centre: centres.b1 },
    { icon: FileText, isDuplicate: false, delay: 0.5, label: 'notes.txt',   centre: centres.b2 },
    { icon: FileText, isDuplicate: true,  delay: 0.6, label: 'backup.zip',  centre: centres.b3 },
  ]

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl sm:text-4xl font-bold mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>
          See duplicates in real time
        </h2>
        <p className="text-white/40">MD5 fingerprinting across every connected drive</p>
      </motion.div>

      {/* Panel */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative rounded-3xl border border-white/8 overflow-hidden max-w-2xl mx-auto"
        style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)' }}
      >
        {/* Corner glow */}
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.08) 0%, transparent 70%)' }} />

        <div className="relative px-8 pt-8 pb-10">

          {/* Drive A row */}
          <div className="mb-1">
            <p className="text-[11px] font-semibold text-white/25 uppercase tracking-widest mb-4 text-center">Drive A</p>
            <div className="flex items-center justify-center gap-14">
              {driveA.map((f, i) => <FileCard key={i} {...f} />)}
            </div>
          </div>

          {/* SVG connecting lines — sit between the two rows */}
          <div className="relative h-14 my-1">
            <svg
              className="absolute inset-0 w-full h-full overflow-visible"
              viewBox={`0 0 ${VW} ${VH}`}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="dup-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%"   stopColor="#10b981" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              {duplicatePairs.map((p, i) => (
                <motion.line
                  key={i}
                  x1={p.from.x} y1={p.from.y}
                  x2={p.to.x}   y2={p.to.y}
                  stroke="url(#dup-grad)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: p.delay, duration: 0.9 }}
                />
              ))}
            </svg>
            {/* Travelling pulse dots */}
            {duplicatePairs.map((p, i) => (
              <PulseDot key={i} from={p.from} to={p.to} delay={p.delay + 0.9} />
            ))}
          </div>

          {/* Drive B row */}
          <div className="mt-1">
            <div className="flex items-center justify-center gap-14">
              {driveB.map((f, i) => <FileCard key={i} {...f} />)}
            </div>
            <p className="text-[11px] font-semibold text-white/25 uppercase tracking-widest mt-4 text-center">Drive B</p>
          </div>

          {/* Status pill */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.4, duration: 0.5 }}
            className="mt-7 flex justify-center"
          >
            <div className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-emerald-400/25 bg-emerald-400/5">
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
              <span className="text-xs font-medium text-emerald-400">Detecting duplicates across drives…</span>
            </div>
          </motion.div>

        </div>

        {/* Scan line */}
        <motion.div
          className="absolute left-0 w-full h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.45), transparent)' }}
          initial={{ top: 0, opacity: 0 }}
          animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear', delay: 1 }}
        />
      </motion.div>
    </section>
  )
}

// ─── TypeText ─────────────────────────────────────────────────────────────────
// Types text once when the element enters the viewport, then stays static.
// cardDelay: extra seconds to wait after the card's own entrance animation.
function TypeText({ text, speed = 20, cardDelay = 0 }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone]           = useState(false)
  const ref        = useRef(null)
  const rafRef     = useRef(null)
  const startedRef = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true
          // honour the card's entrance delay before typing begins
          const kick = setTimeout(() => {
            let i = 0
            function tick() {
              i++
              setDisplayed(text.slice(0, i))
              if (i < text.length) {
                rafRef.current = setTimeout(tick, speed)
              } else {
                setDone(true)
              }
            }
            tick()
          }, cardDelay * 1000)
          return () => clearTimeout(kick)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => {
      observer.disconnect()
      clearTimeout(rafRef.current)
    }
  }, [text, speed, cardDelay])

  return (
    <span ref={ref}>
      {displayed}
      {!done && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
          className="inline-block w-px h-[0.9em] bg-current align-middle ml-px opacity-70"
        />
      )}
    </span>
  )
}

// ─── Page data ────────────────────────────────────────────────────────────────
const features = [
  { icon: Users,    title: 'Multi-account scanning', desc: 'Connect unlimited Google Drive accounts and scan them all in one unified view.' },
  { icon: Copy,     title: 'Cross-drive duplicates',  desc: 'Find identical files spread across different accounts using MD5 fingerprinting.' },
  { icon: Leaf,     title: 'Carbon footprint',         desc: 'See the real CO₂ cost of your digital clutter translated into km driven and Netflix hours.' },
  { icon: Search,   title: 'Search across drives',     desc: 'One search bar finds any file across all your connected Google Drive accounts instantly.' },
]

const extras = [
  { icon: Clock,       title: 'Find old files',       desc: "Identify files you haven't touched in years. Archive or delete them with confidence." },
  { icon: HardDrive,   title: 'Large file detection', desc: 'Quickly spot files taking up the most space and decide what to keep or trash.' },
  { icon: TrendingDown,title: 'One-click cleanup',    desc: 'Select files and trash them instantly — no need to switch between multiple Drive accounts.' },
]

const stats = [
  { value: '2.5M',   label: 'tonnes CO₂ from cloud storage yearly', from: 0, to: 2.5,   suffix: 'M', decimals: 1 },
  { value: '68%',    label: 'of cloud files never accessed again',   from: 0, to: 68,    suffix: '%', decimals: 0 },
  { value: '$0.023', label: 'per GB/month wasted on digital clutter',from: 0, to: 0.023, suffix: '',  prefix: '$', decimals: 3 },
  { value: '100%',   label: 'free to get started',                   from: 0, to: 100,   suffix: '%', decimals: 0 },
]

// ─── Counting Number ──────────────────────────────────────────────────────────
function CountingNumber({ from, to, suffix = '', prefix = '', decimals = 0, duration = 1800, introComplete = false }) {
  const [count, setCount] = useState(from)
  const [started, setStarted] = useState(false)
  const ref = useRef(null)
  const rafRef = useRef(null)
  const isVisibleRef = useRef(false)

  // Watch intersection — but only trigger once intro is done
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { isVisibleRef.current = entry.isIntersecting },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  // Start counting as soon as intro completes AND element is visible
  useEffect(() => {
    if (!introComplete || started) return
    if (isVisibleRef.current) setStarted(true)
  }, [introComplete, started])

  useEffect(() => {
    if (!started) return
    const startTime = performance.now()
    function animate(now) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(from + (to - from) * eased)
      if (progress < 1) rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [started, from, to, duration])

  return (
    <span ref={ref}>
      {prefix}{count.toFixed(decimals)}{suffix}
    </span>
  )
}

// ─── Landing ──────────────────────────────────────────────────────────────────
export default function Landing() {
  const { user } = useAuth()
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const introTimer = window.setTimeout(() => setShowIntro(false), 1700)
    return () => window.clearTimeout(introTimer)
  }, [])

  useEffect(() => {
    document.body.style.overflowY = showIntro ? 'hidden' : ''
    return () => { document.body.style.overflowY = '' }
  }, [showIntro])

  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] text-white overflow-x-hidden" style={{ fontFamily: 'SFProDisplay, sans-serif' }}>

      {/* ── Aurora background (sits behind everything) ── */}
      <AuroraBackground />

      {/* ── Intro splash ── */}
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

      {/* ── Main content ── */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={showIntro ? { opacity: 0, y: 40 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={showIntro ? 'pointer-events-none select-none' : ''}
      >

        {/* Nav */}
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full border-b border-white/5 backdrop-blur-sm bg-[#0a0f0d]/80 sticky top-0 z-50"
        >
          <div className="w-full px-4 sm:px-6 lg:px-10 py-3 sm:py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="DriveAudit" className="h-8 w-auto" />
              <span className="text-xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>DriveAudit</span>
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

        {/* ── Typewriter credit strip ── */}
        <div className="w-full px-4 sm:px-6 lg:px-10 py-2.5 border-b border-white/[0.03]">
          <TypewriterCredit />
        </div>

        {/* Hero */}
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
                <div className="text-3xl font-bold text-[#3db274] mb-1" style={{ fontFamily: 'Sreda, sans-serif' }}>
                  <CountingNumber from={s.from} to={s.to} suffix={s.suffix} prefix={s.prefix || ''} decimals={s.decimals} introComplete={!showIntro} />
                </div>
                <div className="text-xs text-white/30 leading-relaxed">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── Drive Visualization ── */}
        <DriveVisualization />

        {/* Features */}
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
                <h3 className="font-semibold mb-2 text-sm">
                  <TypeText text={f.title} speed={28} cardDelay={i * 0.1 + 0.5} />
                </h3>
                <p className="text-xs text-white/40 leading-relaxed">
                  <TypeText text={f.desc} speed={12} cardDelay={i * 0.1 + 0.9} />
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Extras */}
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
                <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: 'Sreda, sans-serif' }}>
                  <TypeText text={e.title} speed={28} cardDelay={i * 0.1 + 0.5} />
                </h3>
                <p className="text-white/40 text-sm leading-relaxed">
                  <TypeText text={e.desc} speed={12} cardDelay={i * 0.1 + 0.9} />
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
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

        {/* Footer */}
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