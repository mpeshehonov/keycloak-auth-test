import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type Keycloak from 'keycloak-js'
import { keycloak } from './keycloak'

type TokenUser = {
  name?: string
  email?: string
  roles: string[]
}

type AuthContextValue = {
  keycloak: Keycloak
  authenticated: boolean
  loading: boolean
  user: TokenUser | null
  sessionExpired: boolean
  login: () => Promise<void>
  logout: () => Promise<void>
  hasRole: (role: string) => boolean
  clearSessionExpired: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function readUserFromToken(): TokenUser | null {
  const parsed = keycloak.tokenParsed as
    | (Record<string, unknown> & {
        name?: string
        email?: string
        preferred_username?: string
        realm_access?: { roles?: string[] }
      })
    | undefined

  if (!parsed) {
    return null
  }

  return {
    name: parsed.name || parsed.preferred_username,
    email: parsed.email,
    roles: parsed.realm_access?.roles ?? [],
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [user, setUser] = useState<TokenUser | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    let mounted = true
    let refreshInterval: number | undefined

    const bootstrap = async () => {
      try {
        const isAuthenticated = await keycloak.init({
          onLoad: 'check-sso',
          pkceMethod: 'S256',
          checkLoginIframe: false,
        })

        if (!mounted) {
          return
        }

        setAuthenticated(isAuthenticated)
        setUser(isAuthenticated ? readUserFromToken() : null)
      } catch {
        if (!mounted) {
          return
        }
        setAuthenticated(false)
        setUser(null)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }

      keycloak.onTokenExpired = async () => {
        try {
          await keycloak.updateToken(30)
          if (mounted) {
            setAuthenticated(!!keycloak.authenticated)
            setUser(keycloak.authenticated ? readUserFromToken() : null)
          }
        } catch {
          if (mounted) {
            setSessionExpired(true)
            setAuthenticated(false)
            setUser(null)
          }
        }
      }

      refreshInterval = window.setInterval(async () => {
        if (!keycloak.authenticated) {
          return
        }
        try {
          await keycloak.updateToken(30)
          if (mounted) {
            setUser(readUserFromToken())
          }
        } catch {
          if (mounted) {
            setSessionExpired(true)
            setAuthenticated(false)
            setUser(null)
          }
        }
      }, 10000)
    }

    void bootstrap()

    return () => {
      mounted = false
      if (refreshInterval) {
        window.clearInterval(refreshInterval)
      }
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      keycloak,
      authenticated,
      loading,
      user,
      sessionExpired,
      login: async () => {
        await keycloak.login()
      },
      logout: async () => {
        setSessionExpired(false)
        await keycloak.logout()
      },
      hasRole: (role: string) => {
        return !!user?.roles.includes(role)
      },
      clearSessionExpired: () => {
        setSessionExpired(false)
      },
    }),
    [authenticated, loading, sessionExpired, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
