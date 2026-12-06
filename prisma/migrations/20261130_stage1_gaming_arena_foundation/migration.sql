-- STAGE 1: Educational Gaming Arena Foundation
-- Safe, additive migration: Creates Game, StudentGameProfile, and StudentGameProgress

CREATE TABLE IF NOT EXISTS "Game" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT,
    "coverImage" TEXT,
    "supportedGrades" TEXT NOT NULL DEFAULT '["Grade 6","Grade 7","Grade 8","Grade 9","Grade 10"]',
    "subjects" TEXT NOT NULL DEFAULT '["Mathematics"]',
    "minPlayers" INTEGER NOT NULL DEFAULT 1,
    "maxPlayers" INTEGER NOT NULL DEFAULT 2,
    "gameType" TEXT NOT NULL DEFAULT 'RACING',
    "renderingMode" TEXT NOT NULL DEFAULT '2D',
    "status" TEXT NOT NULL DEFAULT 'COMING_SOON',
    "developmentStatus" TEXT NOT NULL DEFAULT 'PLANNED',
    "isPriority" BOOLEAN NOT NULL DEFAULT false,
    "version" TEXT NOT NULL DEFAULT '1.0.0',
    "launchRoute" TEXT NOT NULL DEFAULT '/gaming/play',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "StudentGameProfile" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "totalXp" INTEGER NOT NULL DEFAULT 0,
    "coins" INTEGER NOT NULL DEFAULT 100,
    "level" INTEGER NOT NULL DEFAULT 1,
    "matchesPlayed" INTEGER NOT NULL DEFAULT 0,
    "matchesWon" INTEGER NOT NULL DEFAULT 0,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "highestStreak" INTEGER NOT NULL DEFAULT 0,
    "badges" TEXT NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentGameProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "StudentGameProgress" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "highScore" INTEGER NOT NULL DEFAULT 0,
    "levelReached" INTEGER NOT NULL DEFAULT 1,
    "timesPlayed" INTEGER NOT NULL DEFAULT 0,
    "lastPlayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentGameProgress_pkey" PRIMARY KEY ("id")
);

-- Unique Indexes
CREATE UNIQUE INDEX IF NOT EXISTS "Game_slug_key" ON "Game"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "StudentGameProfile_studentId_key" ON "StudentGameProfile"("studentId");
CREATE UNIQUE INDEX IF NOT EXISTS "StudentGameProgress_studentId_gameId_key" ON "StudentGameProgress"("studentId", "gameId");

-- Query Performance Indexes
CREATE INDEX IF NOT EXISTS "Game_status_idx" ON "Game"("status");
CREATE INDEX IF NOT EXISTS "Game_isPriority_idx" ON "Game"("isPriority");
CREATE INDEX IF NOT EXISTS "Game_displayOrder_idx" ON "Game"("displayOrder");
CREATE INDEX IF NOT EXISTS "StudentGameProfile_studentId_idx" ON "StudentGameProfile"("studentId");
CREATE INDEX IF NOT EXISTS "StudentGameProgress_studentId_idx" ON "StudentGameProgress"("studentId");
CREATE INDEX IF NOT EXISTS "StudentGameProgress_gameId_idx" ON "StudentGameProgress"("gameId");

-- Foreign Keys with Cascade Delete
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'StudentGameProfile_studentId_fkey'
    ) THEN
        ALTER TABLE "StudentGameProfile" ADD CONSTRAINT "StudentGameProfile_studentId_fkey" 
        FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'StudentGameProgress_studentId_fkey'
    ) THEN
        ALTER TABLE "StudentGameProgress" ADD CONSTRAINT "StudentGameProgress_studentId_fkey" 
        FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'StudentGameProgress_gameId_fkey'
    ) THEN
        ALTER TABLE "StudentGameProgress" ADD CONSTRAINT "StudentGameProgress_gameId_fkey" 
        FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
