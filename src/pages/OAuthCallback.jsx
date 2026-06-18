import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useDrives } from '../context/DrivesContext'

export default function OAuthCallback() {
  const [status, setStatus] = useState('Connecting your Drive…')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()
  const { fetchDrives } = useDrives()
  const hasRun = useRef(false)

  useEffect(() => {
    if (!user) return
    if (hasRun.current) return
    hasRun.current = true

    const run = async () => {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const errorParam = params.get('error')

      window.history.replaceState({}, '', '/oauth/callback')

      if (errorParam) {
        setError('Google sign-in was cancelled.')
        setTimeout(() => navigate('/dashboard'), 2000)
        return
      }

      if (!code) {
        setError('No authorization code received.')
        setTimeout(() => navigate('/dashboard'), 2000)
        return
      }

      try {
        setStatus('Exchanging authorization code…')

        let { data: authData } = await supabase.auth.getSession()
        let accessToken = authData?.session?.access_token
        if (!accessToken) {
          const { data: refreshed } = await supabase.auth.refreshSession()
          accessToken = refreshed?.session?.access_token
        }

        // ✅ Token exchange happens server-side — secret never exposed
        const { data, error: fnError } = await supabase.functions.invoke('exchange-drive-token', {
          body: {
            code,
            redirectUri: `${window.location.origin}/oauth/callback`,
          },
          ...(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}),
        })

        if (fnError) throw fnError
        if (data?.error) throw new Error(data.error)

        setStatus('Saving your Drive connection…')

        const { error: dbError } = await supabase.from('connected_drives').upsert({
          user_id: user.id,
          provider: 'google',
          account_email: data.email,
          access_token: data.accessToken,
          refresh_token: data.refreshToken || '',
          expires_at: new Date(Date.now() + (data.expiresIn || 3600) * 1000).toISOString(),
        }, { onConflict: 'user_id,account_email' })

        if (dbError) throw dbError

        setStatus('Drive connected!')
        await fetchDrives()
        setTimeout(() => navigate('/dashboard'), 1000)
      } catch (err) {
        console.error(err)
        setError(err.message || 'Something went wrong.')
        setTimeout(() => navigate('/dashboard'), 3000)
      }
    }

    run()
  }, [user, navigate, fetchDrives])

  return (
    <div className="w-full min-h-screen bg-black flex items-center justify-center p-4"
      style={{ fontFamily: 'SFProDisplay, sans-serif' }}>
      <div className="bg-white/5 border border-white/8 rounded-2xl p-8 text-center max-w-sm w-full text-white">
        {error ? (
          <>
            <div className="text-red-400 text-3xl mb-4">✕</div>
            <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Sreda, sans-serif' }}>
              Connection failed
            </h2>
            <p className="text-white/60 text-sm">{error}</p>
            <p className="text-white/40 text-xs mt-3">Redirecting back…</p>
          </>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full border-2 border-brand-light border-t-transparent animate-spin mx-auto mb-6" />
            <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Sreda, sans-serif' }}>
              Connecting Drive
            </h2>
            <p className="text-white/60 text-sm">{status}</p>
          </>
        )}
      </div>
    </div>
  )
}
