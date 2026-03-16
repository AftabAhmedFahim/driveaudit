import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { Mail, Lock, User } from 'lucide-react'

// ─── FloatingInput ────────────────────────────────────────────────────────────
// A controlled input with a label that floats above when focused or filled.
function FloatingInput({ id, label, type = 'text', value, onChange, placeholder, icon: Icon, required, minLength }) {
  const [focused, setFocused] = useState(false)
  const lifted = focused || (value && value.length > 0)

  return (
    <div className="relative">
      {/* Icon */}
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none z-10" />

      {/* Floating label */}
      <label
        htmlFor={id}
        className="absolute left-10 pointer-events-none transition-all duration-200 z-10"
        style={{
          top:      lifted ? '6px'        : '50%',
          transform: lifted ? 'none'       : 'translateY(-50%)',
          fontSize:  lifted ? '10px'       : '13px',
          color:     lifted ? (focused ? '#3db274' : 'rgba(255,255,255,0.35)') : 'rgba(255,255,255,0.25)',
          lineHeight: 1,
        }}
      >
        {label}
      </label>

      {/* Input */}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        placeholder={focused ? placeholder : ''}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full pl-10 pr-4 pt-5 pb-2 bg-white/5 border rounded-xl text-white text-sm focus:outline-none transition-colors"
        style={{
          borderColor: focused ? 'rgba(61,178,116,0.5)' : 'rgba(255,255,255,0.08)',
        }}
      />
    </div>
  )
}

// ─── Uncontrolled FloatingInput (for the name field which has no value/onChange) ──
function FloatingInputUncontrolled({ id, label, type = 'text', placeholder, icon: Icon }) {
  const [focused, setFocused] = useState(false)
  const [val, setVal] = useState('')
  const lifted = focused || val.length > 0

  return (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none z-10" />

      <label
        htmlFor={id}
        className="absolute left-10 pointer-events-none transition-all duration-200 z-10"
        style={{
          top:       lifted ? '6px'   : '50%',
          transform: lifted ? 'none'  : 'translateY(-50%)',
          fontSize:  lifted ? '10px'  : '13px',
          color:     lifted ? (focused ? '#3db274' : 'rgba(255,255,255,0.35)') : 'rgba(255,255,255,0.25)',
          lineHeight: 1,
        }}
      >
        {label}
      </label>

      <input
        id={id}
        type={type}
        value={val}
        onChange={e => setVal(e.target.value)}
        placeholder={focused ? placeholder : ''}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full pl-10 pr-4 pt-5 pb-2 bg-white/5 border rounded-xl text-white text-sm focus:outline-none transition-colors"
        style={{
          borderColor: focused ? 'rgba(61,178,116,0.5)' : 'rgba(255,255,255,0.08)',
        }}
      />
    </div>
  )
}

export default function AuthPage({ mode = 'login' }) {
  const [isSignUp, setIsSignUp] = useState(mode === 'signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (!isSignUp) {
        const { error } = await signIn(email, password)
        if (error) throw error
        navigate('/dashboard')
      } else {
        const { error } = await signUp(email, password)
        if (error) throw error
        setDone(true)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{ fontFamily: 'SFProDisplay, sans-serif' }}>

      {/* Animated background blobs */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-32 -right-32 sm:-top-40 sm:-right-40 w-64 h-64 sm:w-80 sm:h-80 bg-[#3db274]/8 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1.2, 1, 1.2], rotate: [90, 0, 90] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-32 -left-32 sm:-bottom-40 sm:-left-40 w-64 h-64 sm:w-80 sm:h-80 bg-[#3db274]/8 rounded-full blur-3xl pointer-events-none"
      />

      <div className="w-full max-w-md relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>

          {/* Logo + name */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex flex-col items-center gap-2.5 sm:gap-3 mb-3">
              <img src="/logo.png" alt="DriveAudit" className="h-12 sm:h-14 w-auto" />
              <span className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: 'Sreda, sans-serif' }}>
                DriveAudit
              </span>
            </Link>
            <p className="text-white/40 text-sm mt-1">Clean drives, clear conscience</p>
          </div>

          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-white/3 border border-white/8 rounded-2xl p-6 sm:p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-[#3db274]/15 flex items-center justify-center mx-auto mb-4">
                <span className="text-[#3db274] text-2xl">✓</span>
              </div>
              <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Sreda, sans-serif' }}>
                Check your email
              </h2>
              <p className="text-white/40 text-sm">
                We sent a confirmation link to <span className="text-white/70">{email}</span>
              </p>
              <button
                onClick={() => { setDone(false); setIsSignUp(false) }}
                className="mt-6 text-[#3db274] text-sm hover:text-[#4dc785] transition-colors"
              >
                Back to sign in
              </button>
            </motion.div>
          ) : (
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6 sm:p-8">

              {/* Sign in / Sign up toggle */}
              <div className="flex gap-1 p-1 bg-white/5 rounded-xl mb-6">
                <button
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    !isSignUp ? 'bg-[#3db274] text-white shadow' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  Sign in
                </button>
                <button
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isSignUp ? 'bg-[#3db274] text-white shadow' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={handle} className="space-y-4">
                <AnimatePresence>
                  {isSignUp && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <FloatingInputUncontrolled
                        id="name"
                        label="Full name"
                        type="text"
                        placeholder="Aftab Ahmed"
                        icon={User}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <FloatingInput
                  id="email"
                  label="Email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  icon={Mail}
                />

                <FloatingInput
                  id="password"
                  label="Password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  icon={Lock}
                />

                {error && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-xl"
                  >
                    {error}
                  </motion.p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#3db274] hover:bg-[#2d8a5a] text-white font-medium text-sm transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-lg shadow-[#3db274]/20"
                >
                  {loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
                </button>
              </form>
            </div>
          )}

          <div className="text-center mt-5">
            <Link to="/" className="text-white/25 hover:text-white/50 transition-colors text-xs">
              ← Back to home
            </Link>
          </div>

        </motion.div>
      </div>
    </div>
  )
}