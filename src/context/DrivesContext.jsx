import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const DrivesContext = createContext(null)

export function DrivesProvider({ children }) {
  const { user } = useAuth()
  const [drives, setDrives] = useState([])
  const [loadingDrives, setLoadingDrives] = useState(false)

  const fetchDrives = useCallback(async () => {
    if (!user) return
    setLoadingDrives(true)
    const { data, error } = await supabase
      .from('connected_drives')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    if (!error) setDrives(data || [])
    setLoadingDrives(false)
  }, [user])

  useEffect(() => { fetchDrives() }, [fetchDrives])

  const getFreshSessionAccessToken = async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw new Error('Failed to read session. Please sign in again.')

    let session = data?.session || null
    const nowSeconds = Math.floor(Date.now() / 1000)
    const isExpiredOrNearExpiry = !session || !session.expires_at || session.expires_at <= nowSeconds + 60

    if (isExpiredOrNearExpiry) {
      const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession()
      if (refreshError || !refreshed?.session) {
        throw new Error('Your session expired. Please sign in again.')
      }
      session = refreshed.session
    }

    if (!session?.access_token) throw new Error('No active session. Please sign in again.')
    return session.access_token
  }

  const connectDrive = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    const redirectUri = `${window.location.origin}/oauth/callback`
    const scope = [
      'https://www.googleapis.com/auth/drive.metadata.readonly',
      'https://www.googleapis.com/auth/drive.file',
      'email',
      'profile',
    ].join(' ')

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope,
      access_type: 'offline',
      prompt: 'consent select_account',
    })

    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`
  }

  const disconnectDrive = async (driveId) => {
    await supabase.from('connected_drives').delete().eq('id', driveId)
    setDrives(prev => prev.filter(d => d.id !== driveId))
  }

  const refreshDriveToken = async (drive) => {
    const accessToken = await getFreshSessionAccessToken()

    const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/refresh-drive-token`
    const res = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ driveId: drive.id }),
    })

    const raw = await res.text()
    const data = raw ? JSON.parse(raw) : {}
    if (!res.ok) throw new Error(data?.error || `Failed to refresh Drive token (${res.status})`)
    await fetchDrives()
    return data.accessToken
  }

  return (
    <DrivesContext.Provider value={{
      drives, loadingDrives, connectDrive, disconnectDrive, refreshDriveToken, fetchDrives
    }}>
      {children}
    </DrivesContext.Provider>
  )
}

export const useDrives = () => useContext(DrivesContext)
