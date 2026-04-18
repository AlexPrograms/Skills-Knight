import { create } from 'zustand'

interface UiState {
  showPointsToast: boolean
  lastPointsAwarded: number
  showLevelUpModal: boolean
  newLevel: number
  setPointsToast: (points: number) => void
  hidePointsToast: () => void
  setLevelUp: (level: number) => void
  hideLevelUp: () => void
}

export const useUiStore = create<UiState>((set) => ({
  showPointsToast: false,
  lastPointsAwarded: 0,
  showLevelUpModal: false,
  newLevel: 1,
  setPointsToast: (points) => set({ showPointsToast: true, lastPointsAwarded: points }),
  hidePointsToast: () => set({ showPointsToast: false }),
  setLevelUp: (level) => set({ showLevelUpModal: true, newLevel: level }),
  hideLevelUp: () => set({ showLevelUpModal: false }),
}))
