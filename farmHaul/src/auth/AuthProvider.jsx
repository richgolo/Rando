import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { addFirstVehicle } from './firstVehicle'

const AuthContext = createContext(null)

// Keeps track of who is signed in (session) and their FarmHaul profile (role, name, phone, area).
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = still checking
  // Remember WHICH user the loaded profile belongs to, so we know when it is stale.
  const [loaded, setLoaded] = useState({ userId: null, profile: null })

  const loadProfile = useCallback(async (userId) => {
    if (!userId) return
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    setLoaded({ userId, profile: data })
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      loadProfile(data.session?.user.id)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      // A "reset password" email link signs the person in; send them to the page
      // where they choose the new password (in case the link opened another page).
      if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== '/reset-password') {
        window.location.replace('/reset-password')
        return
      }
      setSession(newSession)
      // Don't await Supabase calls inside this callback (it can deadlock); defer instead.
      setTimeout(() => loadProfile(newSession?.user.id), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile])

  const userId = session?.user.id ?? null
  const profileReady = !userId || loaded.userId === userId
  const currentProfile = userId && loaded.userId === userId ? loaded.profile : null

  // Transporters give their vehicle at sign-up. It can only be saved once they are
  // signed in (and their profile exists), so do it the first time that happens.
  useEffect(() => {
    if (currentProfile?.role === 'transporter') addFirstVehicle(session.user)
  }, [currentProfile, session])

  const value = {
    session,
    user: session?.user ?? null,
    profile: currentProfile,
    loading: session === undefined || !profileReady,
    refreshProfile: () => loadProfile(userId),
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
