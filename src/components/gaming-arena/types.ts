/**
 * STAGE 1 — EDUCATIONAL GAMING ARENA FOUNDATION
 * Core Types, SDK Interfaces, and Lifecycle Contracts
 */

export type GameGrade = 'Grade 5' | 'Grade 6' | 'Grade 7' | 'Grade 8' | 'Grade 9' | 'Grade 10';
export type GameSubject = 'Mathematics' | 'Science' | 'English' | 'Logic' | 'Economics';
export type GameType = 'RACING' | 'ADVENTURE' | 'STRATEGY' | 'PUZZLE' | 'SIMULATION' | 'TRIVIA';
export type RenderingMode = '2D' | '3D';
export type GameAvailabilityStatus = 'AVAILABLE' | 'COMING_SOON' | 'LOCKED';
export type GameDevelopmentStatus = 'RELEASED' | 'BETA' | 'IN_DEVELOPMENT' | 'PLANNED';

export type GameLifecycleState =
  | 'UNINITIALIZED'
  | 'INITIALIZING'
  | 'READY'
  | 'PLAYING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'ERROR'
  | 'EXITED';

/**
 * Metadata definition for every game in the catalogue
 */
export interface GameMetadata {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  coverImage: string;
  supportedGrades: string[];
  subjects: GameSubject[];
  minPlayers: number;
  maxPlayers: number;
  gameType: GameType;
  renderingMode: RenderingMode;
  status: GameAvailabilityStatus;
  developmentStatus: GameDevelopmentStatus;
  isPriority: boolean;
  version: string;
  launchRoute: string;
  displayOrder: number;
}

/**
 * Standard game session identifying player and match context
 */
export interface GameSession {
  sessionId: string;
  gameId: string;
  gameVersion: string;
  studentId: string;
  studentName: string;
  grade: string;
  mode: 'SOLO' | '1V1' | 'CLASSROOM';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  startTime: number;
  isSoundEnabled: boolean;
  customConfig?: Record<string, any>;
}

/**
 * Standard result payload submitted when a game completes
 */
export interface GameResultPayload {
  sessionId: string;
  gameId: string;
  studentId: string;
  score: number;
  accuracyPercentage?: number;
  timeSpentSeconds: number;
  itemsAnswered?: number;
  itemsCorrect?: number;
  levelReached?: number;
  xpEarned: number;
  coinsEarned: number;
  achievementsUnlocked?: string[];
  metadata?: Record<string, any>;
}

/**
 * Standard SDK contract every game module must follow
 */
export interface GameSDKContract {
  /** Initialize the game container, engine, and configuration */
  init(container: HTMLElement, session: GameSession): Promise<boolean>;

  /** Start gameplay */
  start(): void;

  /** Pause gameplay */
  pause(): void;

  /** Resume gameplay */
  resume(): void;

  /** Handle state updates from host or server */
  onStateUpdate(state: Record<string, any>): void;

  /** Toggle sound on/off */
  setSoundEnabled(enabled: boolean): void;

  /** Handle resize or fullscreen toggles */
  onResize(width: number, height: number): void;

  /** Request early exit with cleanup */
  destroy(): void;
}

/**
 * Event callbacks provided by the host container to the game module
 */
export interface GameHostCallbacks {
  onScoreUpdate: (newScore: number, streak?: number) => void;
  onStateChange: (newState: GameLifecycleState) => void;
  onGameComplete: (result: GameResultPayload) => void;
  onError: (error: string) => void;
  onExitRequest: () => void;
}

/**
 * Plug-in game module definition
 */
export interface GameModuleDefinition {
  metadata: GameMetadata;
  createInstance: (callbacks: GameHostCallbacks) => GameSDKContract;
}

/**
 * Student Gamified Profile
 */
export interface StudentGamingProfile {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  totalXp: number;
  coins: number;
  level: number;
  matchesPlayed: number;
  matchesWon: number;
  currentStreak: number;
  highestStreak: number;
  badges: string[];
}

/**
 * Student Game Progress Entry
 */
export interface StudentGameProgressItem {
  gameId: string;
  gameName: string;
  highScore: number;
  levelReached: number;
  timesPlayed: number;
  lastPlayedAt: string;
  badgeUnlocked?: string;
}

/**
 * Live Classroom Game Participant
 */
export interface LiveGameParticipant {
  studentId: string;
  studentName: string;
  grade: string;
  score: number;
  joinedAt: number;
  lastActiveAt?: number;
}

/**
 * AI-Generated Game Question Payload
 */
export interface AIGameQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  topic?: string;
}

/**
 * Live Teacher-Hosted Game Session
 */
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
