import { useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import { useUserStore } from '../stores/userStore'
import { useUiStore } from '../stores/uiStore'

let socket: Socket | null = null

export function useRealtime() {
  const { user, accessToken } = useUserStore()
  const { setPointsToast, setLevelUp } = useUiStore()

  useEffect(() => {
    if (!user || !accessToken) return

    socket = io(import.meta.env.VITE_API_URL ?? '', {
      auth: { token: accessToken },
      transports: ['websocket'],
    })

    socket.on('connect', () => {
      socket?.emit('join', `user:${user.id}`)
    })

    socket.on('points:awarded', (data: { points: number; newTotal: number; leveledUp: boolean; newLevel?: number }) => {
      setPointsToast(data.points)
      if (data.leveledUp && data.newLevel) {
        setLevelUp(data.newLevel)
      }
    })

    socket.on('connect_error', (err) => {
      console.warn('Socket connect error:', err.message)
    })

    return () => {
      socket?.disconnect()
      socket = null
    }
  }, [user?.id, accessToken])
}
