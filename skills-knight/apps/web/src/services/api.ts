import axios from 'axios'
import { useUserStore } from '../stores/userStore'
import type { User, SkillLog, LogResult, AiInsight, UserQuest, CosmeticItem, Achievement } from '../types'

const client = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

client.interceptors.request.use((config) => {
  const token = useUserStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        useUserStore.getState().setAccessToken(data.accessToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return client(original)
      } catch {
        useUserStore.getState().logout()
        window.location.href = '/auth'
      }
    }
    return Promise.reject(err)
  }
)

export const api = {
  // Auth
  register: async (data: { email: string; username: string; password: string; dateOfBirth: string }) => {
    const res = await client.post<{ accessToken: string; user: User }>('/auth/register', data)
    return res.data
  },
  login: async (data: { email: string; password: string }) => {
    const res = await client.post<{ accessToken: string; user: User }>('/auth/login', data)
    return res.data
  },
  logout: () => client.post('/auth/logout'),
  getMe: async () => {
    const res = await client.get<User>('/auth/me')
    return res.data
  },
  completeOnboarding: async (data: { characterClass?: string; onboardingDone?: boolean }) => {
    const res = await client.patch<User>('/auth/onboarding', data)
    return res.data
  },

  // Logs
  createLog: async (data: {
    skillCategory: string
    subSkill: string
    effortLevel: string
    description?: string
    enjoymentRating?: number
    moodTag?: string
    durationMinutes?: number
  }) => {
    const res = await client.post<LogResult>('/logs', data)
    return res.data
  },
  getLogs: async (limit = 20, offset = 0) => {
    const res = await client.get<SkillLog[]>('/logs', { params: { limit, offset } })
    return res.data
  },
  getWeeklyStats: async () => {
    const res = await client.get('/logs/stats/weekly')
    return res.data
  },

  // Skills
  getSkillStats: async (days = 90) => {
    const res = await client.get<{ categoryTotals: Record<string, any>; stats: any[] }>('/skills/stats', { params: { days } })
    return res.data
  },
  getSkillTimeline: async (category: string, days = 30) => {
    const res = await client.get(`/skills/timeline/${category}`, { params: { days } })
    return res.data
  },

  // Character
  getCharacter: async () => {
    const res = await client.get('/character')
    return res.data
  },
  equipItem: async (cosmeticId: string, slot: string) => {
    const res = await client.patch('/character/equip', { cosmeticId, slot })
    return res.data
  },
  unequipItem: async (cosmeticId: string) => {
    const res = await client.patch('/character/unequip', { cosmeticId })
    return res.data
  },
  changeClass: async (characterClass: string) => {
    const res = await client.patch('/character/class', { characterClass })
    return res.data
  },

  // Cosmetics
  getOwnedCosmetics: async () => {
    const res = await client.get<CosmeticItem[]>('/cosmetics')
    return res.data
  },

  // Quests
  getQuests: async () => {
    const res = await client.get<UserQuest[]>('/quests')
    return res.data
  },
  getDailyQuest: async () => {
    const res = await client.get<UserQuest>('/quests/daily')
    return res.data
  },

  // Achievements
  getAchievements: async () => {
    const res = await client.get<Achievement[]>('/achievements/all')
    return res.data
  },

  // AI Insights
  getInsights: async () => {
    const res = await client.get<AiInsight[]>('/ai/insights')
    return res.data
  },
  markInsightRead: async (id: string) => {
    const res = await client.patch(`/ai/insights/${id}/read`)
    return res.data
  },
  requestCareerInsight: async () => {
    const res = await client.post('/ai/insights/career')
    return res.data
  },
  requestStrengthInsight: async () => {
    const res = await client.post('/ai/insights/strength')
    return res.data
  },
  requestWeeklySummary: async () => {
    const res = await client.post('/ai/insights/weekly')
    return res.data
  },
}
