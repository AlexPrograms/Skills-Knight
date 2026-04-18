-- CreateEnum
CREATE TYPE "CharacterClass" AS ENUM ('KNIGHT', 'WIZARD', 'ROGUE', 'BARD', 'ENGINEER');

-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('SCIENCE', 'TECHNOLOGY', 'CREATIVE', 'HUMANITIES', 'LANGUAGES', 'SOCIAL', 'SPORT', 'PRACTICAL');

-- CreateEnum
CREATE TYPE "EffortLevel" AS ENUM ('LIGHT', 'MEDIUM', 'DEEP');

-- CreateEnum
CREATE TYPE "CosmeticType" AS ENUM ('HEAD', 'BODY', 'ACCESSORY', 'BACKGROUND', 'EMOTE');

-- CreateEnum
CREATE TYPE "UnlockType" AS ENUM ('XP_THRESHOLD', 'STREAK', 'QUEST_REWARD', 'DEFAULT', 'PURCHASE');

-- CreateEnum
CREATE TYPE "Rarity" AS ENUM ('COMMON', 'RARE', 'LEGENDARY');

-- CreateEnum
CREATE TYPE "QuestType" AS ENUM ('DAILY', 'WEEKLY', 'MILESTONE');

-- CreateEnum
CREATE TYPE "InsightType" AS ENUM ('WEEKLY_SUMMARY', 'STRENGTH_IDENTIFIED', 'INTEREST_ALERT', 'CAREER_SUGGESTION', 'STREAK_ENCOURAGEMENT', 'ACTIVITY_FEEDBACK');

-- CreateEnum
CREATE TYPE "AiSource" AS ENUM ('LOCAL_GEMMA', 'CLAUDE_API');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "characterClass" "CharacterClass" NOT NULL DEFAULT 'KNIGHT',
    "activeSkinId" TEXT,
    "equippedItems" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "totalXp" INTEGER NOT NULL DEFAULT 0,
    "currentLevel" INTEGER NOT NULL DEFAULT 1,
    "streakCount" INTEGER NOT NULL DEFAULT 0,
    "streakLastDate" TIMESTAMP(3),
    "onboardingDone" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skillCategory" "SkillCategory" NOT NULL,
    "subSkill" TEXT NOT NULL,
    "effortLevel" "EffortLevel" NOT NULL,
    "description" TEXT,
    "enjoymentRating" INTEGER,
    "moodTag" TEXT,
    "durationMinutes" INTEGER,
    "pointsAwarded" INTEGER NOT NULL,
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "skill_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_stats" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skillCategory" "SkillCategory" NOT NULL,
    "subSkill" TEXT NOT NULL,
    "totalPoints" INTEGER NOT NULL DEFAULT 0,
    "logCount" INTEGER NOT NULL DEFAULT 0,
    "lastLoggedAt" TIMESTAMP(3),
    "isRusty" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "skill_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cosmetic_items" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "CosmeticType" NOT NULL,
    "characterClass" "CharacterClass",
    "unlockType" "UnlockType" NOT NULL,
    "unlockThreshold" INTEGER,
    "isSeasonal" BOOLEAN NOT NULL DEFAULT false,
    "rarity" "Rarity" NOT NULL DEFAULT 'COMMON',
    "assetUrl" TEXT NOT NULL,
    "previewUrl" TEXT,

    CONSTRAINT "cosmetic_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_cosmetics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cosmeticId" TEXT NOT NULL,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_cosmetics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "iconUrl" TEXT NOT NULL,
    "xpReward" INTEGER NOT NULL,
    "condition" JSONB NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_achievements" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "achievementId" TEXT NOT NULL,
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_quests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questType" "QuestType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "targetSkill" "SkillCategory",
    "targetCount" INTEGER NOT NULL,
    "currentCount" INTEGER NOT NULL DEFAULT 0,
    "rewardXp" INTEGER NOT NULL,
    "rewardCosmeticId" TEXT,
    "expiresAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_quests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_insights" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "insightType" "InsightType" NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "aiSource" "AiSource" NOT NULL,
    "dataHash" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "ai_insights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "skill_logs_userId_loggedAt_idx" ON "skill_logs"("userId", "loggedAt");

-- CreateIndex
CREATE INDEX "skill_logs_userId_skillCategory_idx" ON "skill_logs"("userId", "skillCategory");

-- CreateIndex
CREATE UNIQUE INDEX "skill_stats_userId_skillCategory_subSkill_key" ON "skill_stats"("userId", "skillCategory", "subSkill");

-- CreateIndex
CREATE UNIQUE INDEX "user_cosmetics_userId_cosmeticId_key" ON "user_cosmetics"("userId", "cosmeticId");

-- CreateIndex
CREATE UNIQUE INDEX "user_achievements_userId_achievementId_key" ON "user_achievements"("userId", "achievementId");

-- CreateIndex
CREATE INDEX "user_quests_userId_completedAt_idx" ON "user_quests"("userId", "completedAt");

-- CreateIndex
CREATE INDEX "ai_insights_userId_generatedAt_idx" ON "ai_insights"("userId", "generatedAt");

-- AddForeignKey
ALTER TABLE "skill_logs" ADD CONSTRAINT "skill_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_stats" ADD CONSTRAINT "skill_stats_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_cosmetics" ADD CONSTRAINT "user_cosmetics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_cosmetics" ADD CONSTRAINT "user_cosmetics_cosmeticId_fkey" FOREIGN KEY ("cosmeticId") REFERENCES "cosmetic_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_quests" ADD CONSTRAINT "user_quests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_insights" ADD CONSTRAINT "ai_insights_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
