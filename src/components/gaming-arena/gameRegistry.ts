/**
 * STAGE 1 — EDUCATIONAL GAMING ARENA FOUNDATION
 * Game Registry and Modular Contract Implementation
 */

import type {
  GameMetadata,
  GameModuleDefinition,
  GameSDKContract,
  GameSession,
  GameHostCallbacks,
} from './types';

/**
 * Initial 8 registered educational games for Grades 5–10
 */
export const INITIAL_GAMES_CATALOGUE: GameMetadata[] = [
  {
    id: 'brain-racers',
    slug: 'brain-racers',
    name: 'Brain Racers',
    shortDescription: 'High-octane multi-lap racing where mental arithmetic, speed calculations, and problem accuracy boost your vehicle to the finish line.',
    description: 'Race across vibrant tracks! Solve grade-appropriate mental arithmetic, BODMAS, and algebraic equations to charge your nitro boosts. Fast streaks unlock turbo overtakes.',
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
    description: 'An interactive exploration quest across mysterious islands. Decode coordinates, measure angles, calculate geometric areas, and uncover rare educational relics before time expires.',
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
    description: 'Command your kingdom through computational strategy. Balance linear equations to recruit knights, calculate percentages to collect resources, and defend your stronghold.',
    coverImage: 'https://images.unsplash.com/photo-1533158307587-828f0a76ef46?w=800&auto=format&fit=crop&q=80',
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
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
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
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
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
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
    supportedGrades: ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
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

/**
 * In-memory Registry holding Game Modules
 */
class GameRegistryService {
  private games: Map<string, GameMetadata> = new Map();
  private modules: Map<string, GameModuleDefinition> = new Map();

  constructor() {
    INITIAL_GAMES_CATALOGUE.forEach((g) => this.registerGame(g));
  }

  /**
   * Register or update a game in the registry
   */
  public registerGame(metadata: GameMetadata, module?: GameModuleDefinition) {
    this.games.set(metadata.id, metadata);
    if (module) {
      this.modules.set(metadata.id, module);
    }
  }

  /**
   * Retrieve all games ordered by priority and display order
   */
  public getAllGames(): GameMetadata[] {
    return Array.from(this.games.values()).sort((a, b) => {
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      return a.displayOrder - b.displayOrder;
    });
  }

  /**
   * Retrieve a game by ID or Slug
   */
  public getGame(idOrSlug: string): GameMetadata | undefined {
    return this.games.get(idOrSlug) || Array.from(this.games.values()).find((g) => g.slug === idOrSlug);
  }

  /**
   * Retrieve games matching a student's grade
   */
  public getGamesForGrade(grade: string): GameMetadata[] {
    const cleanGrade = grade.trim().toLowerCase();
    const matchNum = cleanGrade.match(/(\d+)/)?.[1];

    return this.getAllGames().filter((game) => {
      return game.supportedGrades.some((g) => {
        const targetNum = g.match(/(\d+)/)?.[1];
        if (matchNum && targetNum) {
          return matchNum === targetNum;
        }
        return g.toLowerCase().includes(cleanGrade);
      });
    });
  }

  /**
   * Retrieve initial release priority games (Brain Racers & Treasure Island)
   */
  public getPriorityGames(): GameMetadata[] {
    return this.getAllGames().filter((g) => g.isPriority);
  }

  /**
   * Check if a game has an active registered playable module
   */
  public hasModule(gameId: string): boolean {
    return this.modules.has(gameId);
  }

  /**
   * Get the registered game module instance
   */
  public getModule(gameId: string): GameModuleDefinition | undefined {
    return this.modules.get(gameId);
  }
}

export const GameRegistry = new GameRegistryService();

/**
 * Standard Foundation SDK Implementation verifying the contract
 */
export function createFoundationSDKInstance(
  _game: GameMetadata,
  callbacks: GameHostCallbacks
): GameSDKContract {
  let sessionState: GameSession | null = null;
  let _score = 0;

  return {
    async init(_container: HTMLElement, session: GameSession): Promise<boolean> {
      sessionState = session;
      _score = 0;
      callbacks.onScoreUpdate(_score);
      callbacks.onStateChange('READY');
      return true;
    },

    start() {
      callbacks.onStateChange('PLAYING');
    },

    pause() {
      callbacks.onStateChange('PAUSED');
    },

    resume() {
      callbacks.onStateChange('PLAYING');
    },

    onStateUpdate(_state: Record<string, any>) {
      // Handles external state synchronization
    },

    setSoundEnabled(_enabled: boolean) {
      if (sessionState) {
        sessionState.isSoundEnabled = _enabled;
      }
    },

    onResize(_width: number, _height: number) {
      // Handles viewport resize
    },

    destroy() {
      callbacks.onStateChange('EXITED');
      sessionState = null;
    },
  };
}
