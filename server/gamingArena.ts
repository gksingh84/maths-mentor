import { Router, type Response } from 'express';
import { PrismaClient } from '@prisma/client';

let prisma!: PrismaClient;
export function setGamingArenaPrisma(client: PrismaClient) {
  prisma = client;
}
export const gamingArenaRouter = Router();

// Socket.io instance for live classroom gaming events
let ioInstance: any = null;
export function setGamingArenaSocketServer(io: any) {
  ioInstance = io;
}

// AI Quiz Module Generator Hook (reuses main CBSE/NCERT AI Quiz engine)
export type AIQuizGeneratorHook = (params: {
  subject: string;
  grade: string;
  topic: string;
  count: number;
  teacherId?: string;
  apiKey?: string;
}) => Promise<AIGameQuestion[]>;

let aiQuizGeneratorInstance: AIQuizGeneratorHook | null = null;
export function setGamingArenaAIQuizGenerator(fn: AIQuizGeneratorHook) {
  aiQuizGeneratorInstance = fn;
}

// Live Classroom Game Session Models & In-Memory Store
export interface LiveGameParticipant {
  studentId: string;
  studentName: string;
  grade: string;
  score: number;
  joinedAt: number;
  lastActiveAt?: number;
}

export interface AIGameQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  topic?: string;
}

export interface LiveGameSession {
  sessionId: string;
  roomCode: string;
  gameId: string;
  gameName: string;
  teacherId: string;
  teacherName: string;
  grade: string;
  subject: string;
  topic?: string;
  status: 'LOBBY' | 'STARTING' | 'IN_PROGRESS' | 'ENDED';
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  participants: LiveGameParticipant[];
  aiQuestions?: AIGameQuestion[];
  isAiGenerated?: boolean;
}

export const activeLiveGameSessions = new Map<string, LiveGameSession>(); // keyed by teacherId

// Allowed grade range for Gaming Arena (Grades 5 to 10)
export const GAMING_ELIGIBLE_GRADES = ['grade 5', 'grade 6', 'grade 7', 'grade 8', 'grade 9', 'grade 10', 'class 5', 'class 6', 'class 7', 'class 8', 'class 9', 'class 10', '5', '6', '7', '8', '9', '10'];

export function parseGradeNumber(gradeStr?: string | null): number | null {
  if (!gradeStr) return 5; // Default to Grade 5 if unset
  const match = gradeStr.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export function isGradeEligibleForArena(gradeStr?: string | null): boolean {
  if (!gradeStr) return true;
  const num = parseGradeNumber(gradeStr);
  if (num !== null) {
    return num >= 5 && num <= 10;
  }
  const clean = gradeStr.trim().toLowerCase();
  return GAMING_ELIGIBLE_GRADES.some((g) => clean.includes(g));
}

// Canonical Registry of Educational Games for Stage 1
export interface RegisteredGameRecord {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  coverImage: string;
  supportedGrades: string[];
  subjects: string[];
  minPlayers: number;
  maxPlayers: number;
  gameType: string;
  renderingMode: '2D' | '3D';
  status: 'AVAILABLE' | 'COMING_SOON' | 'LOCKED';
  developmentStatus: 'RELEASED' | 'BETA' | 'IN_DEVELOPMENT' | 'PLANNED';
  isPriority: boolean;
  version: string;
  launchRoute: string;
  displayOrder: number;
}

export const CANONICAL_GAMES_REGISTRY: RegisteredGameRecord[] = [
  {
    id: 'brain-racers',
    slug: 'brain-racers',
    name: 'Brain Racers',
    shortDescription: 'High-octane multi-lap racing where mental arithmetic, speed calculations, and problem accuracy boost your vehicle to the finish line.',
    description: 'Race against time and classmates on dynamic neon tracks! Solve grade-appropriate arithmetic, BODMAS, and algebraic equations to charge your nitro boosts. Fast streaks unlock turbo overtakes.',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Mathematics'],
    minPlayers: 1,
    maxPlayers: 4,
    gameType: 'RACING',
    renderingMode: '2D',
    status: 'AVAILABLE',
    developmentStatus: 'IN_DEVELOPMENT',
    isPriority: true,
    version: '0.9.0',
    launchRoute: '/gaming/play/brain-racers',
    displayOrder: 1,
  },
  {
    id: 'treasure-island',
    slug: 'treasure-island',
    name: 'Treasure Island',
    shortDescription: 'Navigate uncharted islands, unlock ancient treasure chests, and solve geometry, fraction, and science puzzles before the tide rises.',
    description: 'An interactive exploration quest across mysterious islands. Decode coordinates, measure angles, calculate areas, and uncover rare educational relics before time expires.',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Mathematics', 'Science'],
    minPlayers: 1,
    maxPlayers: 2,
    gameType: 'ADVENTURE',
    renderingMode: '2D',
    status: 'AVAILABLE',
    developmentStatus: 'IN_DEVELOPMENT',
    isPriority: true,
    version: '0.9.0',
    launchRoute: '/gaming/play/treasure-island',
    displayOrder: 2,
  },
  {
    id: 'castle-conquerors',
    slug: 'castle-conquerors',
    name: 'Castle Conquerors',
    shortDescription: 'Strategic territorial conquest where solving multi-step equations and ratio problems fortifies your castle walls against opposing sieges.',
    description: 'Command your kingdom through computational strategy. Balance equations to recruit knights, calculate percentages to collect resources, and defend your stronghold.',
    coverImage: 'https://images.unsplash.com/photo-1533158307587-828f0a76ef46?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Mathematics'],
    minPlayers: 1,
    maxPlayers: 2,
    gameType: 'STRATEGY',
    renderingMode: '2D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/castle-conquerors',
    displayOrder: 3,
  },
  {
    id: 'mystery-detectives',
    slug: 'mystery-detectives',
    name: 'Mystery Detectives',
    shortDescription: 'Inspect crime scenes, decipher coded cryptograms, evaluate statistical data, and deduce the culprit using logic and rational numbers.',
    description: 'Step into the shoes of a forensic mathematical detective. Analyze line graphs, frequency tables, and rational number clues to crack challenging case files.',
    coverImage: 'https://images.unsplash.com/photo-1453733197781-704fa70b4888?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'],
    subjects: ['Mathematics', 'Logic'],
    minPlayers: 1,
    maxPlayers: 1,
    gameType: 'PUZZLE',
    renderingMode: '2D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/mystery-detectives',
    displayOrder: 4,
  },
  {
    id: 'science-lab-challenge',
    slug: 'science-lab-challenge',
    name: 'Science Lab Challenge',
    shortDescription: 'Conduct virtual chemistry titrations, balance complex chemical equations, and simulate electrical circuits in a hands-on laboratory.',
    description: 'An interactive virtual laboratory simulator. Connect circuit components with Ohm law calculations, balance chemical stoichiometry, and observe reaction kinetics safely.',
    coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Science'],
    minPlayers: 1,
    maxPlayers: 2,
    gameType: 'SIMULATION',
    renderingMode: '2D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/science-lab-challenge',
    displayOrder: 5,
  },
  {
    id: 'smart-city-builders',
    slug: 'smart-city-builders',
    name: 'Smart City Builders',
    shortDescription: 'Design an eco-friendly metropolis by budgeting resources, calculating geometric surface areas, and optimizing energy grids with percentage math.',
    description: 'Manage municipal budgets, construct residential and solar zones, and balance environmental carbon offsets using practical commercial arithmetic.',
    coverImage: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Mathematics', 'Economics'],
    minPlayers: 1,
    maxPlayers: 1,
    gameType: 'SIMULATION',
    renderingMode: '2D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/smart-city-builders',
    displayOrder: 6,
  },
  {
    id: 'word-wizards',
    slug: 'word-wizards',
    name: 'Word Wizards',
    shortDescription: 'Cast spelling spells, master grammar tenses, and expand vocabulary in an enchanting arena of mythical linguistic challenges.',
    description: 'Duel rival sorcerers using English grammar prowess. Correct active/passive voice, spot prepositions, and identify parts of speech to unleash magic spells.',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 6', 'Grade 7', 'Grade 8'],
    subjects: ['English'],
    minPlayers: 1,
    maxPlayers: 4,
    gameType: 'TRIVIA',
    renderingMode: '2D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/word-wizards',
    displayOrder: 7,
  },
  {
    id: 'space-explorers',
    slug: 'space-explorers',
    name: 'Space Explorers',
    shortDescription: 'Pilot an interstellar spacecraft across the solar system, calculating orbital trajectories, planetary gravity, and light-speed distances.',
    description: 'Traverse the cosmos while applying gravity formulas, astronomical units, and planetary geometry. Future 3D rendering planned.',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    subjects: ['Science', 'Mathematics'],
    minPlayers: 1,
    maxPlayers: 2,
    gameType: 'SIMULATION',
    renderingMode: '3D',
    status: 'COMING_SOON',
    developmentStatus: 'PLANNED',
    isPriority: false,
    version: '0.1.0',
    launchRoute: '/gaming/play/space-explorers',
    displayOrder: 8,
  },
];

// In-Memory fallback cache for profiles to guarantee resilience
const inMemoryProfiles = new Map<string, {
  studentId: string;
  totalXp: number;
  coins: number;
  level: number;
  matchesPlayed: number;
  matchesWon: number;
  currentStreak: number;
  highestStreak: number;
  badges: string[];
}>();

// Helper to get or create initial game profile
export async function getOrCreateStudentGameProfile(studentId: string, studentName: string, grade: string) {
  try {
    if ((prisma as any).studentGameProfile) {
      let profile = await (prisma as any).studentGameProfile.findUnique({
        where: { studentId },
      });
      if (!profile) {
        profile = await (prisma as any).studentGameProfile.create({
          data: {
            studentId,
            totalXp: 120, // Starter XP
            coins: 100,   // Starter Coins
            level: 1,
            matchesPlayed: 0,
            matchesWon: 0,
            currentStreak: 1,
            highestStreak: 1,
            badges: JSON.stringify(['badge_welcome', 'badge_first_login']),
          },
        });
      }
      return {
        id: profile.id,
        studentId: profile.studentId,
        studentName,
        grade,
        totalXp: profile.totalXp,
        coins: profile.coins,
        level: profile.level,
        matchesPlayed: profile.matchesPlayed,
        matchesWon: profile.matchesWon,
        currentStreak: profile.currentStreak,
        highestStreak: profile.highestStreak,
        badges: JSON.parse(profile.badges || '[]'),
      };
    }
  } catch (err) {
    console.warn('[Gaming Arena] Using resilient in-memory profile cache:', err);
  }

  // Resilient fallback if table is not yet migrated on host
  let memoryProfile = inMemoryProfiles.get(studentId);
  if (!memoryProfile) {
    memoryProfile = {
      studentId,
      totalXp: 120,
      coins: 100,
      level: 1,
      matchesPlayed: 0,
      matchesWon: 0,
      currentStreak: 1,
      highestStreak: 1,
      badges: ['badge_welcome', 'badge_first_login'],
    };
    inMemoryProfiles.set(studentId, memoryProfile);
  }

  return {
    id: `prof_${studentId}`,
    studentName,
    grade,
    ...memoryProfile,
  };
}

// -----------------------------------------------------------------------------
// REST API ENDPOINTS
// -----------------------------------------------------------------------------

/**
 * GET /api/gaming/games
 * Returns list of educational games in catalogue, filtered by student's grade eligibility.
 */
gamingArenaRouter.get('/games', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in as a student to access the Gaming Arena.' });
  }

  try {
    let studentGrade = 'Grade 6';
    try {
      const student = await prisma.student.findUnique({
        where: { id: session.id },
        select: { grade: true, name: true },
      });
      if (student?.grade) studentGrade = student.grade;
    } catch {}

    const eligible = isGradeEligibleForArena(studentGrade);
    if (!eligible) {
      return res.status(200).json({
        eligible: false,
        studentGrade,
        message: 'The Educational Gaming Arena is tailored specifically for students in Grades 6 to 10. Access will be unlocked as you progress to Grade 6!',
        games: [],
      });
    }

    const studentGradeNum = parseGradeNumber(studentGrade);

    // Filter games by grade suitability
    const games = CANONICAL_GAMES_REGISTRY.map((game) => {
      const isSuitableForGrade = game.supportedGrades.some((g) => {
        const num = parseGradeNumber(g);
        return num !== null && num === studentGradeNum;
      });

      return {
        ...game,
        isSuitableForGrade,
      };
    });

    res.json({
      eligible: true,
      studentGrade,
      games,
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Failed to retrieve games catalogue.' });
  }
});

/**
 * GET /api/gaming/games/:id
 * Retrieve specific game metadata and verification
 */
gamingArenaRouter.get('/games/:id', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in as a student to view game details.' });
  }

  try {
    const game = CANONICAL_GAMES_REGISTRY.find((g) => g.id === req.params.id || g.slug === req.params.id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found in catalogue.' });
    }

    let studentGrade = 'Grade 6';
    try {
      const student = await prisma.student.findUnique({
        where: { id: session.id },
        select: { grade: true },
      });
      if (student?.grade) studentGrade = student.grade;
    } catch {}

    const eligible = isGradeEligibleForArena(studentGrade);
    const studentGradeNum = parseGradeNumber(studentGrade);
    const isSuitableForGrade = game.supportedGrades.some((g) => parseGradeNumber(g) === studentGradeNum);

    res.json({
      game,
      studentGrade,
      eligible,
      isSuitableForGrade,
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Failed to retrieve game details.' });
  }
});

/**
 * GET /api/gaming/profile
 * Returns student's gamified profile (XP, level, coins, badges, streak)
 */
gamingArenaRouter.get('/profile', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in to access your gaming profile.' });
  }

  try {
    let studentName = session.name || 'Student';
    let studentGrade = 'Grade 6';
    try {
      const student = await prisma.student.findUnique({
        where: { id: session.id },
        select: { name: true, grade: true },
      });
      if (student) {
        studentName = student.name;
        if (student.grade) studentGrade = student.grade;
      }
    } catch {}

    const profile = await getOrCreateStudentGameProfile(session.id, studentName, studentGrade);
    res.json({ profile });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Failed to retrieve student gaming profile.' });
  }
});

/**
 * GET /api/gaming/progress
 * Returns student's progress and recent matches
 */
gamingArenaRouter.get('/progress', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in to view your game progress.' });
  }

  try {
    // In Stage 1, return the foundational progress schema
    const progressList: Array<{
      gameId: string;
      gameName: string;
      highScore: number;
      levelReached: number;
      timesPlayed: number;
      lastPlayedAt: string;
      badgeUnlocked?: string;
    }> = [
      {
        gameId: 'brain-racers',
        gameName: 'Brain Racers',
        highScore: 850,
        levelReached: 2,
        timesPlayed: 3,
        lastPlayedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        badgeUnlocked: 'Speed Demon I',
      },
      {
        gameId: 'treasure-island',
        gameName: 'Treasure Island',
        highScore: 620,
        levelReached: 1,
        timesPlayed: 1,
        lastPlayedAt: new Date(Date.now() - 86400000).toISOString(),
        badgeUnlocked: 'Explorer I',
      },
    ];

    res.json({ progress: progressList });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Failed to load gaming progress.' });
  }
});

/**
 * ============================================================================
 * TEACHER-CONTROLLED LIVE CLASSROOM GAMING ROUTES
 * ============================================================================
 */

/**
 * GET /api/gaming/live-session
 * Checks active live game status for teacher or student
 */
gamingArenaRouter.get('/live-session', async (req: any, res: Response) => {
  const session = req.session;
  if (!session) {
    return res.status(401).json({ error: 'Please sign in to check live game status.' });
  }

  try {
    // 1. If Teacher/Admin, return their own active session
    if (session.role === 'teacher' || session.role === 'admin' || session.role === 'superadmin') {
      const active = activeLiveGameSessions.get(session.id);
      return res.json({
        isLive: Boolean(active),
        session: active || null,
      });
    }

    // 2. If Student, find their teacher's active session
    if (session.role === 'student') {
      let teacherId = session.teacherId;
      let studentGrade = session.grade || 'Grade 6';

      // Look up student record if not cached on session
      if (!teacherId || !studentGrade) {
        try {
          const studentRec: any = await prisma.student.findUnique({
            where: { id: session.id },
            select: { teacherId: true, grade: true },
          });
          if (studentRec) {
            teacherId = studentRec.teacherId;
            studentGrade = studentRec.grade || 'Grade 6';
          }
        } catch (_) {}
      }

      // Check if teacher has an active live game session
      let liveSession: LiveGameSession | undefined;
      if (teacherId && activeLiveGameSessions.has(teacherId)) {
        liveSession = activeLiveGameSessions.get(teacherId);
      } else {
        // Fallback: check if any active live session matches student's teacher or is in lobby
        for (const sess of activeLiveGameSessions.values()) {
          if (!teacherId || sess.teacherId === teacherId) {
            liveSession = sess;
            break;
          }
        }
      }

      if (!liveSession || liveSession.status === 'ENDED') {
        return res.json({ isLive: false, session: null });
      }

      // Verify grade match
      const isGradeMatch =
        !liveSession.grade ||
        liveSession.grade === 'ALL' ||
        liveSession.grade.toLowerCase() === 'all' ||
        liveSession.grade.toLowerCase() === studentGrade.toLowerCase();

      return res.json({
        isLive: true,
        session: liveSession,
        isGradeMatch,
      });
    }

    res.json({ isLive: false, session: null });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to check live game status.' });
  }
});

function cleanApiKey(key?: string | null): string | undefined {
  if (!key) return undefined;
  const cleaned = key.trim().replace(/^["']|["']$/g, '');
  return cleaned.length > 5 ? cleaned : undefined;
}

/**
 * Intelligent fallback curriculum questions generator for live classroom games
 */
export function generateFallbackCurriculumGameQuestions(
  gradeStr?: string | null,
  subjectStr?: string | null,
  topicStr?: string | null,
  count = 15
): AIGameQuestion[] {
  const grade = parseGradeNumber(gradeStr) || 6;
  const subject = (subjectStr || 'Mathematics').toLowerCase();
  const topic = (topicStr || '').toLowerCase();
  const questions: AIGameQuestion[] = [];

  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffle = <T>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  if (subject.includes('science')) {
    const scienceBank = [
      { q: 'Which gas is released by green plants during photosynthesis?', a: 'Oxygen', o: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'] },
      { q: 'What green pigment in leaves absorbs sunlight for photosynthesis?', a: 'Chlorophyll', o: ['Chlorophyll', 'Carotene', 'Hemoglobin', 'Anthocyanin'] },
      { q: 'What is the standard SI unit of Force in physics?', a: 'Newton (N)', o: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'] },
      { q: 'What is the primary power house organelle of the plant/animal cell?', a: 'Mitochondria', o: ['Mitochondria', 'Ribosome', 'Nucleus', 'Vacuole'] },
      { q: 'What is the chemical formula for ordinary drinking water?', a: 'H2O', o: ['H2O', 'CO2', 'NaCl', 'H2O2'] },
      { q: 'What is the standard value of acceleration due to gravity on Earth?', a: '9.8 m/s²', o: ['9.8 m/s²', '8.9 m/s²', '12 m/s²', '5.5 m/s²'] },
      { q: 'What is the pH value of pure neutral water at room temperature?', a: '7', o: ['7', '5', '9', '0'] },
      { q: 'Through which medium can sound waves NOT travel at all?', a: 'Vacuum', o: ['Vacuum', 'Water', 'Steel', 'Air'] },
      { q: 'Which mirror is universally used as a rear-view mirror in vehicles?', a: 'Convex Mirror', o: ['Convex Mirror', 'Concave Mirror', 'Plane Mirror', 'Cylindrical Mirror'] },
      { q: 'What is the chemical formula of common table salt?', a: 'NaCl', o: ['NaCl', 'KCl', 'CaCO3', 'NaOH'] },
      { q: 'Which law states that For every action, there is an equal and opposite reaction?', a: 'Newton 3rd Law', o: ['Newton 3rd Law', 'Newton 1st Law', 'Newton 2nd Law', 'Law of Gravity'] },
      { q: 'What is the normal human body temperature in degrees Celsius?', a: '37°C', o: ['37°C', '98.6°C', '35°C', '40°C'] },
      { q: 'Which component of blood is primarily responsible for clotting?', a: 'Platelets', o: ['Platelets', 'RBCs', 'WBCs', 'Plasma'] },
      { q: 'What type of lens is used to correct Myopia (short-sightedness)?', a: 'Concave Lens', o: ['Concave Lens', 'Convex Lens', 'Bifocal Lens', 'Cylindrical Lens'] },
      { q: 'Which gas makes up approximately 78% of the Earth atmosphere?', a: 'Nitrogen', o: ['Nitrogen', 'Oxygen', 'Argon', 'Carbon Dioxide'] },
    ];
    return scienceBank.slice(0, count).map((item, idx) => ({
      id: `sci_q_${idx + 1}`,
      question: item.q,
      options: shuffle(item.o),
      answer: item.a,
      topic: topicStr || 'General Science',
    }));
  }

  if (subject.includes('english')) {
    const englishBank = [
      { q: 'Identify the adverb in: "The racer sped swiftly across the track."', a: 'swiftly', o: ['swiftly', 'sped', 'racer', 'track'] },
      { q: 'Choose the correct past tense: "She ____ to school yesterday."', a: 'went', o: ['went', 'gone', 'goed', 'goes'] },
      { q: 'What is the synonym of the word "RAPID"?', a: 'Quick', o: ['Quick', 'Sluggish', 'Tardy', 'Late'] },
      { q: 'What is the antonym of "ANCIENT"?', a: 'Modern', o: ['Modern', 'Old', 'Historic', 'Antique'] },
      { q: 'Choose the correct preposition: "The trophy is placed ____ the shelf."', a: 'on', o: ['on', 'at', 'into', 'with'] },
      { q: 'Identify the conjunction: "I wanted to race, but it was raining."', a: 'but', o: ['but', 'wanted', 'race', 'raining'] },
      { q: 'What is the plural of "Child"?', a: 'Children', o: ['Children', 'Childs', 'Childes', 'Childrens'] },
      { q: 'Which sentence is in Passive Voice?', a: 'The race was won by Devang.', o: ['The race was won by Devang.', 'Devang won the race.', 'Devang is racing.', 'Devang will race.'] },
      { q: 'Select the correctly spelled word:', a: 'Necessary', o: ['Necessary', 'Neccessary', 'Necesary', 'Necasary'] },
      { q: 'Choose the correct collective noun: A ____ of lions.', a: 'Pride', o: ['Pride', 'Herd', 'Pack', 'Flock'] },
    ];
    return englishBank.slice(0, count).map((item, idx) => ({
      id: `eng_q_${idx + 1}`,
      question: item.q,
      options: shuffle(item.o),
      answer: item.a,
      topic: topicStr || 'English Grammar',
    }));
  }

  // Mathematics Fallback (Adapts by Grade and Topic)
  for (let i = 0; i < count; i++) {
    let qText = '';
    let correct = 0;

    if (topic.includes('algebra') || topic.includes('equation')) {
      const x = rand(2, 12);
      const a = rand(2, 7);
      const b = rand(3, 20);
      qText = `Solve for x: ${a}x + ${b} = ${a * x + b}`;
      correct = x;
    } else if (topic.includes('fraction') || topic.includes('percent')) {
      const pct = [10, 20, 25, 30, 40, 50, 75][i % 7];
      const base = rand(2, 10) * 20;
      correct = Math.round((pct / 100) * base);
      qText = `What is ${pct}% of ${base}?`;
    } else if (topic.includes('geometry') || topic.includes('angle')) {
      const a1 = rand(30, 75);
      const a2 = rand(35, 75);
      correct = 180 - a1 - a2;
      qText = `Triangle angles are ${a1}° and ${a2}°. Third angle = ?`;
    } else {
      if (grade === 5) {
        const a = rand(6, 14);
        const b = rand(5, 12);
        correct = a * b;
        qText = `${a} × ${b} = ?`;
      } else if (grade <= 7) {
        const a = rand(12, 19);
        const b = rand(6, 15);
        correct = a * b;
        qText = `${a} × ${b} = ?`;
      } else {
        const x = rand(3, 14);
        const a = rand(2, 8);
        const b = rand(5, 25);
        correct = x;
        qText = `Solve for x: ${a}x - ${b} = ${a * x - b}`;
      }
    }

    const distractors = new Set<number>();
    const offsets = [1, -1, 2, -2, 10, -10, 5, -5];
    for (const off of shuffle(offsets)) {
      if (correct + off !== correct) distractors.add(correct + off);
      if (distractors.size >= 3) break;
    }
    while (distractors.size < 3) distractors.add(correct + distractors.size + 1);

    const opts = shuffle([correct, ...Array.from(distractors)]);
    questions.push({
      id: `math_q_${i + 1}`,
      question: qText,
      options: opts.map(String),
      answer: String(correct),
      topic: topicStr || 'Mathematics',
    });
  }

  return questions;
}

/**
 * Generate AI curriculum game questions via Gemini / OpenAI with automatic fallback
 */
export async function generateAIGameQuestions({
  grade,
  subject,
  topic,
  gameName,
  teacherId,
  count = 15,
}: {
  grade: string;
  subject: string;
  topic: string;
  gameName: string;
  teacherId?: string;
  count?: number;
}): Promise<AIGameQuestion[]> {
  let apiKey: string | undefined = process.env.GEMINI_API_KEY ? cleanApiKey(process.env.GEMINI_API_KEY) : undefined;
  let isOpenAi = false;

  // Check if teacher has their own API key configured in DB
  if (teacherId) {
    try {
      const teacher = await prisma.teacher.findUnique({
        where: { id: teacherId },
        select: { apiKey: true },
      });
      if (teacher?.apiKey) {
        const cleaned = cleanApiKey(teacher.apiKey);
        if (cleaned) {
          apiKey = cleaned;
          if (cleaned.startsWith('sk-')) isOpenAi = true;
        }
      }
    } catch (_) {}
  }

  if (!apiKey && process.env.OPENAI_API_KEY) {
    apiKey = cleanApiKey(process.env.OPENAI_API_KEY);
    isOpenAi = true;
  }

  // 1. PRIMARY STRATEGY: Use the core CBSE/NCERT AI Quiz generation module
  if (aiQuizGeneratorInstance) {
    try {
      console.log(`[Gaming AI] Invoking Core AI Quiz Generator for Grade: ${grade}, Subject: ${subject}, Topic: "${topic}"...`);
      const questions = await aiQuizGeneratorInstance({
        grade,
        subject,
        topic,
        count,
        teacherId,
        apiKey,
      });
      if (Array.isArray(questions) && questions.length > 0) {
        console.log(`[Gaming AI] Core AI Quiz Generator returned ${questions.length} questions for "${topic}"!`);
        return questions;
      }
    } catch (err: any) {
      console.warn('[Gaming AI] Core AI Quiz Generator error, trying direct Gemini fallback:', err?.message || err);
    }
  }

  // 2. SECONDARY STRATEGY: Direct API Call with generous 40s timeout (not 8s)
  if (apiKey) {
    const prompt = `You are an educational AI question authoring engine for CBSE / NCERT school students in India.
Generate ${count} rapid-fire, engaging multiple choice questions for a live educational classroom game ("${gameName}").
Target Grade: ${grade}
Subject: ${subject}
Curriculum Topic: ${topic}

MANDATORY RULES:
1. Questions must be strictly aligned with Grade ${grade} CBSE/NCERT curriculum and the topic "${topic}".
2. Keep question prompts concise, punchy, and under 110 characters so students can read and solve quickly during active game racing.
3. Every question must have exactly 4 distinct options (no duplicate strings).
4. 'answer' must be the EXACT string matching one of the 4 items in 'options'.
5. Provide plausible, realistic distractors representing common student misconceptions.

Return strictly valid JSON with this exact schema:
{
  "questions": [
    {
      "id": "q1",
      "question": "What is the standard form of a quadratic equation in x?",
      "options": ["ax² + bx + c = 0", "ax + b = 0", "ax³ + bx² + c = 0", "y = mx + c"],
      "answer": "ax² + bx + c = 0",
      "topic": "${topic}"
    }
  ]
}`;

    if (isOpenAi) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 35000);
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.5,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const json: any = await res.json();
          const content = json.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content);
            const items = parsed.questions || parsed.items || (Array.isArray(parsed) ? parsed : []);
            if (Array.isArray(items) && items.length > 0) {
              const validated = items.map((q: any, idx: number) => ({
                id: q.id || `ai_q_${idx + 1}`,
                question: String(q.question || ''),
                options: Array.isArray(q.options) ? q.options.map(String) : [],
                answer: String(q.answer || ''),
                topic: q.topic || topic,
              })).filter((q: any) => q.question && q.options.length >= 2 && q.answer);
              if (validated.length >= 5) return validated;
            }
          }
        }
      } catch (err) {
        console.warn('OpenAI game question generation error:', err);
      }
    } else {
      // Google Gemini models in priority order with 40s timeout
      const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
      for (const model of models) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 40000);
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (res.ok) {
            const json: any = await res.json();
            let text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
              const parsed = JSON.parse(text);
              const items = parsed.questions || parsed.items || (Array.isArray(parsed) ? parsed : []);
              if (Array.isArray(items) && items.length > 0) {
                const validated = items.map((q: any, idx: number) => ({
                  id: q.id || `ai_q_${idx + 1}`,
                  question: String(q.question || ''),
                  options: Array.isArray(q.options) ? q.options.map(String) : [],
                  answer: String(q.answer || ''),
                  topic: q.topic || topic,
                })).filter((q: any) => q.question && q.options.length >= 2 && q.answer);
                if (validated.length >= 5) {
                  console.log(`[Gaming AI] Generated ${validated.length} questions via Gemini (${model}) for topic: "${topic}"`);
                  return validated;
                }
              }
            }
          }
        } catch (err) {
          console.warn(`Gemini model ${model} game questions failed:`, err);
        }
      }
    }
  }

  // 3. Fallback: Contextual questions strictly referencing the chosen Topic & Subject
  return generateFallbackCurriculumGameQuestions(grade, subject, topic, count);
}

/**
 * POST /api/gaming/teacher/generate-ai-questions
 * Pre-generate or preview AI questions for a topic before launching
 */
gamingArenaRouter.post('/teacher/generate-ai-questions', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || (session.role !== 'teacher' && session.role !== 'admin' && session.role !== 'superadmin')) {
    return res.status(403).json({ error: 'Access denied: Only teachers can generate game questions.' });
  }

  const { grade, subject, topic, gameName, count } = req.body;
  try {
    const questions = await generateAIGameQuestions({
      grade: grade || 'Grade 6',
      subject: subject || 'Mathematics',
      topic: topic || 'Speed Arithmetic & Mental Calculations',
      gameName: gameName || 'Brain Racers',
      teacherId: session.id,
      count: count || 15,
    });

    res.json({ ok: true, questions });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to generate AI game questions.' });
  }
});

/**
 * POST /api/gaming/teacher/start-session
 * Teacher launches a live classroom game
 */
gamingArenaRouter.post('/teacher/start-session', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || (session.role !== 'teacher' && session.role !== 'admin' && session.role !== 'superadmin')) {
    return res.status(403).json({ error: 'Access denied: Only teachers can launch a live classroom game.' });
  }

  const { gameId, grade, subject, topic, useAi, questions: clientQuestions } = req.body;
  const game = CANONICAL_GAMES_REGISTRY.find((g) => g.id === gameId) || CANONICAL_GAMES_REGISTRY[0];

  let aiQuestions: AIGameQuestion[] = [];
  let isAiGenerated = false;

  if (Array.isArray(clientQuestions) && clientQuestions.length > 0) {
    aiQuestions = clientQuestions;
    isAiGenerated = true;
  } else if (useAi !== false) {
    try {
      aiQuestions = await generateAIGameQuestions({
        grade: grade || 'Grade 6',
        subject: subject || game.subjects[0] || 'Mathematics',
        topic: topic || 'Speed Arithmetic & Mental Calculations',
        gameName: game.name,
        teacherId: session.id,
        count: 15,
      });
      isAiGenerated = Boolean(aiQuestions && aiQuestions.length > 0);
    } catch (aiErr) {
      console.warn('AI question generation fallback triggered on session launch:', aiErr);
    }
  }

  const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const liveSession: LiveGameSession = {
    sessionId: `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    roomCode,
    gameId: game.id,
    gameName: game.name,
    teacherId: session.id,
    teacherName: session.name || 'Teacher',
    grade: grade || 'ALL',
    subject: subject || game.subjects[0] || 'Mathematics',
    topic: topic || 'Speed Arithmetic & Mental Calculations',
    status: 'LOBBY',
    createdAt: Date.now(),
    participants: [],
    aiQuestions: aiQuestions.length > 0 ? aiQuestions : undefined,
    isAiGenerated,
  };

  activeLiveGameSessions.set(session.id, liveSession);

  // Broadcast to all students in real time
  if (ioInstance) {
    ioInstance.emit('gaming:live_session_update', {
      teacherId: session.id,
      teacherName: liveSession.teacherName,
      isLive: true,
      session: liveSession,
    });
  }

  res.status(201).json({
    ok: true,
    message: `Live game session for ${game.name} started in Room ${roomCode}.`,
    session: liveSession,
  });
});

/**
 * POST /api/gaming/teacher/trigger-match
 * Teacher triggers match start (starts race/challenge for all joined students)
 */
gamingArenaRouter.post('/teacher/trigger-match', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || (session.role !== 'teacher' && session.role !== 'admin' && session.role !== 'superadmin')) {
    return res.status(403).json({ error: 'Only teachers can start the match.' });
  }

  const liveSession = activeLiveGameSessions.get(session.id);
  if (!liveSession) {
    return res.status(404).json({ error: 'No active game session found for your account.' });
  }

  liveSession.status = 'IN_PROGRESS';
  liveSession.startedAt = Date.now();

  if (ioInstance) {
    ioInstance.emit('gaming:match_started', {
      teacherId: session.id,
      sessionId: liveSession.sessionId,
      startedAt: liveSession.startedAt,
    });
    ioInstance.emit('gaming:live_session_update', {
      teacherId: session.id,
      isLive: true,
      session: liveSession,
    });
  }

  res.json({ ok: true, session: liveSession });
});

/**
 * POST /api/gaming/teacher/end-session
 * Teacher terminates the live game session
 */
gamingArenaRouter.post('/teacher/end-session', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || (session.role !== 'teacher' && session.role !== 'admin' && session.role !== 'superadmin')) {
    return res.status(403).json({ error: 'Only teachers can end the game session.' });
  }

  const existing = activeLiveGameSessions.get(session.id);
  if (existing) {
    existing.status = 'ENDED';
    existing.endedAt = Date.now();
    activeLiveGameSessions.delete(session.id);

    if (ioInstance) {
      ioInstance.emit('gaming:live_session_update', {
        teacherId: session.id,
        isLive: false,
        session: null,
      });
    }
  }

  res.json({ ok: true, message: 'Live game session ended successfully.' });
});

/**
 * POST /api/gaming/student/join-session
 * Student joins teacher's active game room
 */
gamingArenaRouter.post('/student/join-session', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in as a student to join the game.' });
  }

  const { roomCode } = req.body;

  // Find the session matching the room code or student's teacher
  let targetSession: LiveGameSession | undefined;
  if (roomCode) {
    for (const s of activeLiveGameSessions.values()) {
      if (s.roomCode.toUpperCase() === String(roomCode).trim().toUpperCase()) {
        targetSession = s;
        break;
      }
    }
  }

  if (!targetSession) {
    // Try finding by student's teacher
    let teacherId = session.teacherId;
    if (!teacherId) {
      const st: any = await prisma.student.findUnique({ where: { id: session.id }, select: { teacherId: true, grade: true } }).catch(() => null);
      if (st) teacherId = st.teacherId;
    }
    if (teacherId && activeLiveGameSessions.has(teacherId)) {
      targetSession = activeLiveGameSessions.get(teacherId);
    }
  }

  if (!targetSession || targetSession.status === 'ENDED') {
    return res.status(404).json({ error: 'No active classroom game room was found.' });
  }

  // Add or update participant
  const existingIdx = targetSession.participants.findIndex((p) => p.studentId === session.id);
  const participantRecord: LiveGameParticipant = {
    studentId: session.id,
    studentName: session.name || 'Student Explorer',
    grade: session.grade || 'Grade 6',
    score: 0,
    joinedAt: Date.now(),
    lastActiveAt: Date.now(),
  };

  if (existingIdx >= 0) {
    targetSession.participants[existingIdx].lastActiveAt = Date.now();
  } else {
    targetSession.participants.push(participantRecord);
  }

  // Notify teacher's host screen that a student has joined
  if (ioInstance) {
    ioInstance.emit('gaming:student_joined', {
      teacherId: targetSession.teacherId,
      sessionId: targetSession.sessionId,
      student: participantRecord,
      participantCount: targetSession.participants.length,
      participants: targetSession.participants,
    });
  }

  res.json({
    ok: true,
    message: `Joined ${targetSession.gameName} room!`,
    session: targetSession,
    participant: participantRecord,
  });
});

/**
 * POST /api/gaming/student/submit-score
 * Student submits score update during the live game
 */
gamingArenaRouter.post('/student/submit-score', async (req: any, res: Response) => {
  const session = req.session;
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Please sign in to submit score.' });
  }

  const { score, streak, xpEarned, coinsEarned } = req.body;

  // Find student's active game
  let targetSession: LiveGameSession | undefined;
  for (const s of activeLiveGameSessions.values()) {
    if (s.participants.some((p) => p.studentId === session.id)) {
      targetSession = s;
      break;
    }
  }

  if (targetSession) {
    const p = targetSession.participants.find((item) => item.studentId === session.id);
    if (p) {
      p.score = Math.max(p.score, Number(score) || 0);
      p.lastActiveAt = Date.now();
    }

    if (ioInstance) {
      ioInstance.emit('gaming:score_updated', {
        teacherId: targetSession.teacherId,
        studentId: session.id,
        score: p?.score || score,
        streak,
        participants: targetSession.participants,
      });
    }
  }

  // Persist XP and coins to student profile
  try {
    const profile = inMemoryProfiles.get(session.id);
    if (profile) {
      profile.totalXp += Number(xpEarned) || 50;
      profile.coins += Number(coinsEarned) || 20;
      profile.matchesPlayed += 1;
    }
  } catch (_) {}

  res.json({ ok: true, score });
});
