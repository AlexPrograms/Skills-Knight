import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'

interface UserState {
  user: User | null
  accessToken: string | null
  setUser: (user: User) => void
  setAccessToken: (token: string) => void
  updateXp: (newXp: number, newLevel: number) => void
  updateStreak: (count: number) => void
  logout: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setUser: (user) => set({ user }),
      setAccessToken: (token) => set({ accessToken: token }),
      updateXp: (newXp, newLevel) =>
        set((state) => ({
          user: state.user ? { ...state.user, totalXp: newXp, currentLevel: newLevel } : null,
        })),
      updateStreak: (count) =>
        set((state) => ({
          user: state.user ? { ...state.user, streakCount: count } : null,
        })),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: 'sk-user' }
  )
)
