import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Auth store — persisted to localStorage.
 * Holds the logged-in user object plus JWT access/refresh tokens.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      /** Store both tokens after a successful login or refresh. */
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),

      /** Store the user profile returned from /auth/login or /auth/me. */
      setUser: (user) => set({ user }),

      /** Full sign-out: wipe everything. */
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    {
      name: 'metronmind-auth',
      // Only persist tokens; user is re-fetched or decoded from token on init.
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
)
