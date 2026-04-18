import { PrismaClient, SkillCategory, EffortLevel } from '@prisma/client'
import Redis from 'ioredis'
import crypto from 'crypto'

export class AiService {
  constructor(private prisma: PrismaClient, private redis: Redis) {}

  // ─────────────────────────────────────────────────────────────
  // LOCAL GEMMA — personal/raw data stays local
  // ─────────────────────────────────────────────────────────────

  private async callGemma(prompt: string, systemPrompt: string): Promise<string> {
    const response = await fetch(`${process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GEMMA_MODEL ?? 'gemma3:4b',
        prompt,
        system: systemPrompt,
        stream: false,
        options: { temperature: 0.7, num_predict: 200 },
      }),
    })

    if (!response.ok) throw new Error(`Ollama error: ${response.status}`)
    const data = await response.json() as { response?: string }
    return data.response?.trim() ?? ''
  }

  async generateActivityFeedback(userId: string, data: {
    skillCategory: SkillCategory
    subSkill: string
    effortLevel: EffortLevel
    description: string
  }) {
    const systemPrompt = `You are Sir Cogsworth, a friendly and encouraging AI coach for teenage learners aged 13-18.
Write SHORT, upbeat feedback (2-3 sentences max) after a teen logs a learning activity.
Be specific, warm, and mention what they actually did. Never be preachy. Use simple language.
Add one small encouragement or tip. Do not use markdown.`

    const prompt = `The user just logged: "${data.description}"
Skill category: ${data.skillCategory}, Specific skill: ${data.subSkill}, Effort: ${data.effortLevel}.
Give them a brief, encouraging response.`

    try {
      const content = await this.callGemma(prompt, systemPrompt)
      await this.prisma.aiInsight.create({
        data: {
          userId,
          insightType: 'ACTIVITY_FEEDBACK',
          title: 'Great work!',
          content,
          aiSource: 'LOCAL_GEMMA',
        },
      })
    } catch (err) {
      console.error('Gemma feedback error:', err)
    }
  }

  async generateWeeklySummary(userId: string) {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const logs = await this.prisma.skillLog.findMany({
      where: { userId, loggedAt: { gte: oneWeekAgo } },
    })

    if (logs.length === 0) return

    const categorySummary = logs.reduce((acc, log) => {
      acc[log.skillCategory] = (acc[log.skillCategory] || 0) + log.pointsAwarded
      return acc
    }, {} as Record<string, number>)

    const totalPoints = logs.reduce((sum, l) => sum + l.pointsAwarded, 0)
    const topCategory = Object.entries(categorySummary).sort((a, b) => b[1] - a[1])[0]
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })

    const systemPrompt = `You are Sir Cogsworth, a friendly AI coach for teens. Write a short, personalised weekly summary (3-4 sentences). Be celebratory and specific. No markdown. No bullet points. Keep it conversational and teen-friendly.`

    const prompt = `User stats for this week:
- Total points earned: ${totalPoints}
- Number of sessions: ${logs.length}
- Top skill this week: ${topCategory?.[0]} (${topCategory?.[1]} points)
- Current streak: ${user.streakCount} days
- Categories active: ${Object.keys(categorySummary).join(', ')}

Write their weekly summary.`

    const content = await this.callGemma(prompt, systemPrompt)
    const dataHash = crypto.createHash('md5').update(prompt).digest('hex')

    const existing = await this.prisma.aiInsight.findFirst({
      where: { userId, insightType: 'WEEKLY_SUMMARY', dataHash },
    })
    if (existing) return

    await this.prisma.aiInsight.create({
      data: {
        userId,
        insightType: 'WEEKLY_SUMMARY',
        title: 'Your week in review',
        content,
        aiSource: 'LOCAL_GEMMA',
        dataHash,
      },
    })
  }

  async checkAndGenerateInterestAlert(userId: string, skillCategory: SkillCategory) {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const count = await this.prisma.skillLog.count({
      where: { userId, skillCategory, loggedAt: { gte: oneWeekAgo } },
    })

    if (count < 5) return

    // Rate-limit: don't generate more than one interest alert per category per week
    const recentAlert = await this.prisma.aiInsight.findFirst({
      where: {
        userId,
        insightType: 'INTEREST_ALERT',
        title: { contains: skillCategory.toLowerCase() },
        generatedAt: { gte: oneWeekAgo },
      },
    })
    if (recentAlert) return

    const systemPrompt = `You are Sir Cogsworth, a teen-friendly AI coach. Write 2 sentences noting that the user has been very active in a skill area this week and encouraging them. Be warm, specific, not cheesy. No markdown.`
    const prompt = `The user has logged ${count} sessions in ${skillCategory} this week. Generate a short interest alert message for them.`

    const content = await this.callGemma(prompt, systemPrompt)

    await this.prisma.aiInsight.create({
      data: {
        userId,
        insightType: 'INTEREST_ALERT',
        title: `You're loving ${skillCategory.toLowerCase()} this week!`,
        content,
        aiSource: 'LOCAL_GEMMA',
      },
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Career + Strength — routed to local Gemma (no API key needed)
  // ─────────────────────────────────────────────────────────────

  async generateCareerInsight(userId: string) {
    const stats = await this.prisma.skillStat.findMany({ where: { userId } })
    if (stats.length < 3) return

    const topCategories = [...new Set(stats.map(s => s.skillCategory))]
    const topSkills = stats
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, 5)
      .map(s => `${s.subSkill} (${s.skillCategory}, ${s.totalPoints} pts)`)

    const systemPrompt = `You are an encouraging AI career guide for teenagers aged 13-18.
Based on a teen's skill activity data, identify 2-3 potential study paths or career directions that align with their demonstrated interests.
Be exploratory and open-minded, not prescriptive. Frame everything as "worth exploring" not "you should do this."
Write in a warm, teen-friendly tone. 3-5 sentences. No markdown. No bullet points.
Do not mention specific universities. Focus on subject areas and broad career directions.`

    const prompt = `A teen's top skills: ${topSkills.join(', ')}.
Active categories: ${topCategories.join(', ')}.
What study paths or career directions might be worth exploring? Keep it encouraging.`

    const dataHash = crypto.createHash('md5').update(prompt).digest('hex')
    const existing = await this.prisma.aiInsight.findFirst({
      where: { userId, insightType: 'CAREER_SUGGESTION', dataHash },
    })
    if (existing) return

    const content = await this.callGemma(prompt, systemPrompt)

    await this.prisma.aiInsight.create({
      data: {
        userId,
        insightType: 'CAREER_SUGGESTION',
        title: 'Where your skills could take you',
        content,
        aiSource: 'LOCAL_GEMMA',
        dataHash,
      },
    })
  }

  async generateStrengthInsight(userId: string) {
    const stats = await this.prisma.skillStat.findMany({
      where: { userId },
      orderBy: { totalPoints: 'desc' },
      take: 10,
    })

    if (stats.length < 3) return

    const topSkills = stats.map(s => `${s.subSkill} (${s.skillCategory}, ${s.totalPoints} pts)`)

    const systemPrompt = `You are Sir Cogsworth, an AI coach for teens. Write 2-3 sentences identifying the user's emerging strength based on their top skill activities. Be specific and affirming. Use the actual skill names. Teen-friendly tone. No markdown.`
    const prompt = `Top skills: ${topSkills.join(', ')}. Write a strength identification message.`

    const content = await this.callGemma(prompt, systemPrompt)

    await this.prisma.aiInsight.create({
      data: {
        userId,
        insightType: 'STRENGTH_IDENTIFIED',
        title: 'Your emerging strength',
        content,
        aiSource: 'LOCAL_GEMMA',
      },
    })
  }

  async getInsights(userId: string) {
    return this.prisma.aiInsight.findMany({
      where: { userId },
      orderBy: { generatedAt: 'desc' },
      take: 20,
    })
  }

  async markInsightRead(insightId: string, userId: string) {
    return this.prisma.aiInsight.updateMany({
      where: { id: insightId, userId },
      data: { readAt: new Date() },
    })
  }
}
