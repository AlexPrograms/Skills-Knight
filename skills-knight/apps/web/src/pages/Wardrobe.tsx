import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { useUserStore } from '../stores/userStore'
import { CharacterDisplay } from '../components/character/CharacterDisplay'
import type { CosmeticType } from '../types'

const TYPE_LABELS: Record<CosmeticType, string> = {
  HEAD: 'Helmets',
  BODY: 'Armour',
  ACCESSORY: 'Accessories',
  BACKGROUND: 'Backgrounds',
  EMOTE: 'Emotes',
}

const RARITY_COLORS = {
  COMMON: 'text-gray-400',
  RARE: 'text-blue-400',
  LEGENDARY: 'text-gold-400',
}

export function Wardrobe() {
  const [activeType, setActiveType] = useState<CosmeticType>('HEAD')
  const { user, setUser } = useUserStore()
  const qc = useQueryClient()

  const { data: cosmetics } = useQuery({ queryKey: ['cosmetics'], queryFn: api.getOwnedCosmetics })

  const equipMutation = useMutation({
    mutationFn: ({ cosmeticId, slot }: { cosmeticId: string; slot: string }) =>
      api.equipItem(cosmeticId, slot),
    onSuccess: (data) => {
      if (user) setUser({ ...user, equippedItems: data.equippedItems })
      qc.invalidateQueries({ queryKey: ['character'] })
    },
  })

  const unequipMutation = useMutation({
    mutationFn: (cosmeticId: string) => api.unequipItem(cosmeticId),
    onSuccess: (data) => {
      if (user) setUser({ ...user, equippedItems: data.equippedItems })
    },
  })

  const typeItems = cosmetics?.filter(c => c.type === activeType) ?? []

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      <div className="px-4 pt-12 pb-2">
        <h1 className="font-display text-3xl text-white">Wardrobe</h1>
        <p className="text-night-600 font-body text-sm">Customise your knight</p>
      </div>

      {/* Character preview */}
      <div className="flex justify-center py-4">
        <CharacterDisplay
          characterClass={user?.characterClass ?? 'KNIGHT'}
          equippedItems={user?.equippedItems ?? []}
          level={user?.currentLevel ?? 1}
        />
      </div>

      {/* Type tabs */}
      <div className="flex gap-2 px-4 overflow-x-auto pb-2 mb-4">
        {(Object.keys(TYPE_LABELS) as CosmeticType[]).map((type) => (
          <button
            key={type}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-body font-semibold transition-all ${
              activeType === type ? 'bg-gold-400 text-night-950' : 'bg-night-800 text-night-600 border border-night-700'
            }`}
            onClick={() => setActiveType(type)}
          >
            {TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div className="px-4 grid grid-cols-2 gap-3">
        {typeItems.length === 0 && (
          <div className="col-span-2 text-center py-10">
            <p className="text-night-600 font-body text-sm">No {TYPE_LABELS[activeType].toLowerCase()} yet.</p>
            <p className="text-night-600 font-body text-xs mt-1">Keep levelling up to unlock more!</p>
          </div>
        )}
        {typeItems.map((item) => {
          const isEquipped = user?.equippedItems.includes(item.id)
          return (
            <motion.div
              key={item.id}
              className={`card-dark p-3 cursor-pointer ${isEquipped ? 'ring-2 ring-gold-400' : ''}`}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (isEquipped) {
                  unequipMutation.mutate(item.id)
                } else {
                  equipMutation.mutate({ cosmeticId: item.id, slot: item.type })
                }
              }}
            >
              {/* Asset placeholder */}
              <div className="aspect-square bg-night-700 rounded-2xl mb-2 flex items-center justify-center text-3xl">
                {item.type === 'HEAD' ? '⛑️' : item.type === 'BODY' ? '🦺' : item.type === 'ACCESSORY' ? '🛡️' : item.type === 'BACKGROUND' ? '🏰' : '💃'}
              </div>
              <p className="font-body text-sm font-semibold text-white truncate">{item.name}</p>
              <p className={`text-xs font-body ${RARITY_COLORS[item.rarity]}`}>{item.rarity}</p>
              {isEquipped && (
                <span className="text-xs text-gold-400 font-body">✓ Equipped</span>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
