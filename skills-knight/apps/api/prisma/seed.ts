import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // ── Cosmetic Items ──────────────────────────────────────────
  const cosmetics = await Promise.all([
    // HEAD items
    prisma.cosmeticItem.upsert({
      where: { id: 'head-default-helmet' },
      create: {
        id: 'head-default-helmet',
        name: 'Iron Helmet',
        description: 'The classic knight helmet.',
        type: 'HEAD',
        unlockType: 'DEFAULT',
        rarity: 'COMMON',
        assetUrl: '/assets/cosmetics/head-iron-helmet.svg',
        previewUrl: '/assets/cosmetics/head-iron-helmet-preview.svg',
      },
      update: {},
    }),
    prisma.cosmeticItem.upsert({
      where: { id: 'head-golden-crown' },
      create: {
        id: 'head-golden-crown',
        name: 'Golden Crown',
        description: 'Earned by reaching 1000 XP.',
        type: 'HEAD',
        unlockType: 'XP_THRESHOLD',
        unlockThreshold: 1000,
        rarity: 'RARE',
        assetUrl: '/assets/cosmetics/head-golden-crown.svg',
        previewUrl: '/assets/cosmetics/head-golden-crown-preview.svg',
      },
      update: {},
    }),
    // BODY items
    prisma.cosmeticItem.upsert({
      where: { id: 'body-default-armour' },
      create: {
        id: 'body-default-armour',
        name: 'Iron Armour',
        description: 'Standard knight armour.',
        type: 'BODY',
        unlockType: 'DEFAULT',
        rarity: 'COMMON',
        assetUrl: '/assets/cosmetics/body-iron-armour.svg',
        previewUrl: '/assets/cosmetics/body-iron-armour-preview.svg',
      },
      update: {},
    }),
    prisma.cosmeticItem.upsert({
      where: { id: 'body-wizard-robes' },
      create: {
        id: 'body-wizard-robes',
        name: 'Wizard Robes',
        description: 'For those who master TECHNOLOGY or SCIENCE.',
        type: 'BODY',
        unlockType: 'XP_THRESHOLD',
        unlockThreshold: 500,
        rarity: 'RARE',
        assetUrl: '/assets/cosmetics/body-wizard-robes.svg',
        previewUrl: '/assets/cosmetics/body-wizard-robes-preview.svg',
      },
      update: {},
    }),
    // ACCESSORY items
    prisma.cosmeticItem.upsert({
      where: { id: 'acc-default-shield' },
      create: {
        id: 'acc-default-shield',
        name: 'Wooden Shield',
        description: 'A starter shield.',
        type: 'ACCESSORY',
        unlockType: 'DEFAULT',
        rarity: 'COMMON',
        assetUrl: '/assets/cosmetics/acc-wooden-shield.svg',
        previewUrl: '/assets/cosmetics/acc-wooden-shield-preview.svg',
      },
      update: {},
    }),
    prisma.cosmeticItem.upsert({
      where: { id: 'acc-streak-amulet' },
      create: {
        id: 'acc-streak-amulet',
        name: 'Streak Amulet',
        description: 'Awarded for a 7-day streak.',
        type: 'ACCESSORY',
        unlockType: 'STREAK',
        unlockThreshold: 7,
        rarity: 'RARE',
        assetUrl: '/assets/cosmetics/acc-streak-amulet.svg',
        previewUrl: '/assets/cosmetics/acc-streak-amulet-preview.svg',
      },
      update: {},
    }),
    // BACKGROUND items
    prisma.cosmeticItem.upsert({
      where: { id: 'bg-default-castle' },
      create: {
        id: 'bg-default-castle',
        name: 'Castle Courtyard',
        description: 'A classic castle backdrop.',
        type: 'BACKGROUND',
        unlockType: 'DEFAULT',
        rarity: 'COMMON',
        assetUrl: '/assets/cosmetics/bg-castle-courtyard.svg',
        previewUrl: '/assets/cosmetics/bg-castle-courtyard-preview.svg',
      },
      update: {},
    }),
    prisma.cosmeticItem.upsert({
      where: { id: 'bg-enchanted-forest' },
      create: {
        id: 'bg-enchanted-forest',
        name: 'Enchanted Forest',
        description: 'Unlock by reaching Level 5.',
        type: 'BACKGROUND',
        unlockType: 'XP_THRESHOLD',
        unlockThreshold: 300,
        rarity: 'RARE',
        assetUrl: '/assets/cosmetics/bg-enchanted-forest.svg',
        previewUrl: '/assets/cosmetics/bg-enchanted-forest-preview.svg',
      },
      update: {},
    }),
    // EMOTE items
    prisma.cosmeticItem.upsert({
      where: { id: 'emote-default-wave' },
      create: {
        id: 'emote-default-wave',
        name: 'Friendly Wave',
        description: 'A warm greeting.',
        type: 'EMOTE',
        unlockType: 'DEFAULT',
        rarity: 'COMMON',
        assetUrl: '/assets/cosmetics/emote-wave.svg',
        previewUrl: '/assets/cosmetics/emote-wave-preview.svg',
      },
      update: {},
    }),
    prisma.cosmeticItem.upsert({
      where: { id: 'emote-victory-dance' },
      create: {
        id: 'emote-victory-dance',
        name: 'Victory Dance',
        description: 'Celebrate a 30-day streak.',
        type: 'EMOTE',
        unlockType: 'STREAK',
        unlockThreshold: 30,
        rarity: 'LEGENDARY',
        assetUrl: '/assets/cosmetics/emote-victory-dance.svg',
        previewUrl: '/assets/cosmetics/emote-victory-dance-preview.svg',
      },
      update: {},
    }),
  ])

  console.log(`Seeded ${cosmetics.length} cosmetic items`)

  // ── Achievements ────────────────────────────────────────────
  const achievements = [
    { id: 'ach-first-log', name: 'First Steps', description: 'Log your first activity', category: 'milestone', iconUrl: '/assets/achievements/first-steps.svg', xpReward: 25, condition: { type: 'log_count', skill: 'ALL', count: 1 } },
    { id: 'ach-streak-7', name: '7-Day Streak', description: 'Maintain a 7-day learning streak', category: 'streak', iconUrl: '/assets/achievements/streak-7.svg', xpReward: 100, condition: { type: 'streak', count: 7 } },
    { id: 'ach-streak-30', name: '30-Day Legend', description: 'Maintain a 30-day learning streak', category: 'streak', iconUrl: '/assets/achievements/streak-30.svg', xpReward: 500, condition: { type: 'streak', count: 30 } },
    // Per-category: 10 logs each
    { id: 'ach-science-10', name: 'Science Apprentice', description: 'Log 10 science activities', category: 'skill', iconUrl: '/assets/achievements/science-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'SCIENCE', count: 10 } },
    { id: 'ach-tech-10', name: 'Tech Wizard', description: 'Log 10 technology activities', category: 'skill', iconUrl: '/assets/achievements/tech-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'TECHNOLOGY', count: 10 } },
    { id: 'ach-creative-10', name: 'Creative Soul', description: 'Log 10 creative activities', category: 'skill', iconUrl: '/assets/achievements/creative-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'CREATIVE', count: 10 } },
    { id: 'ach-humanities-10', name: 'Humanities Scholar', description: 'Log 10 humanities activities', category: 'skill', iconUrl: '/assets/achievements/humanities-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'HUMANITIES', count: 10 } },
    { id: 'ach-languages-10', name: 'Polyglot', description: 'Log 10 language activities', category: 'skill', iconUrl: '/assets/achievements/languages-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'LANGUAGES', count: 10 } },
    { id: 'ach-social-10', name: 'Social Champion', description: 'Log 10 social activities', category: 'skill', iconUrl: '/assets/achievements/social-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'SOCIAL', count: 10 } },
    { id: 'ach-sport-10', name: 'Sport Star', description: 'Log 10 sport activities', category: 'skill', iconUrl: '/assets/achievements/sport-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'SPORT', count: 10 } },
    { id: 'ach-practical-10', name: 'Practical Pro', description: 'Log 10 practical activities', category: 'skill', iconUrl: '/assets/achievements/practical-10.svg', xpReward: 75, condition: { type: 'log_count', skill: 'PRACTICAL', count: 10 } },
    // Total counts
    { id: 'ach-log-50', name: 'Dedicated Learner', description: 'Log 50 activities in total', category: 'milestone', iconUrl: '/assets/achievements/log-50.svg', xpReward: 150, condition: { type: 'log_count', skill: 'ALL', count: 50 } },
    { id: 'ach-log-100', name: 'Century Learner', description: 'Log 100 activities', category: 'milestone', iconUrl: '/assets/achievements/log-100.svg', xpReward: 300, condition: { type: 'log_count', skill: 'ALL', count: 100 } },
    // All categories
    { id: 'ach-all-categories', name: 'Renaissance Knight', description: 'Log at least one activity in all 8 categories', category: 'milestone', iconUrl: '/assets/achievements/renaissance.svg', xpReward: 200, condition: { type: 'all_categories', count: 8 } },
    // Deep focus
    { id: 'ach-deep-5', name: 'Deep Thinker', description: 'Complete 5 deep-focus sessions', category: 'milestone', iconUrl: '/assets/achievements/deep-5.svg', xpReward: 100, condition: { type: 'effort_count', effort: 'DEEP', count: 5 } },
    // XP milestones
    { id: 'ach-xp-500', name: 'Rising Knight', description: 'Reach 500 total XP', category: 'xp', iconUrl: '/assets/achievements/xp-500.svg', xpReward: 0, condition: { type: 'xp', count: 500 } },
    { id: 'ach-xp-2000', name: 'Elite Knight', description: 'Reach 2000 total XP', category: 'xp', iconUrl: '/assets/achievements/xp-2000.svg', xpReward: 0, condition: { type: 'xp', count: 2000 } },
    // Enjoyment
    { id: 'ach-enjoyment-5', name: 'Joyful Learner', description: 'Rate 5 activities with 5 stars', category: 'engagement', iconUrl: '/assets/achievements/joy-5.svg', xpReward: 50, condition: { type: 'max_enjoyment', count: 5 } },
    // Quest completions
    { id: 'ach-quest-10', name: 'Quest Champion', description: 'Complete 10 quests', category: 'quest', iconUrl: '/assets/achievements/quest-10.svg', xpReward: 100, condition: { type: 'quest_complete', count: 10 } },
    { id: 'ach-quest-50', name: 'Quest Legend', description: 'Complete 50 quests', category: 'quest', iconUrl: '/assets/achievements/quest-50.svg', xpReward: 400, condition: { type: 'quest_complete', count: 50 } },
  ]

  for (const ach of achievements) {
    await prisma.achievement.upsert({
      where: { id: ach.id },
      create: ach,
      update: {},
    })
  }

  console.log(`Seeded ${achievements.length} achievements`)
  console.log('Seeding complete!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
