/**
 * STAGE 1 — EDUCATIONAL GAMING ARENA (STUDENT PORTAL)
 * Teacher-Gated Live Classroom Game Interface & Polished EduAshram UI
 */

import { useState, useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  Zap,
  Coins,
  Flame,
  Radio,
  Clock,
  Play,
  Lock,
  RefreshCw,
  Users,
  CheckCircle2,
  Sparkles,
  Search,
} from 'lucide-react';
import type {
  GameMetadata,
  StudentGamingProfile,
  LiveGameSession,
} from './types';
import { INITIAL_GAMES_CATALOGUE } from './gameRegistry';
import { GameLauncherModal } from './GameLauncherModal';
import './gamingArena.css';

interface GamingArenaRootProps {
  student: {
    id: string;
    name?: string;
    grade?: string;
    email?: string;
    teacherId?: string;
    teacherName?: string;
  };
  setNotice?: (msg: string) => void;
}

export function GamingArenaRoot({ student, setNotice }: GamingArenaRootProps) {
  // Games catalogue
  const [games] = useState<GameMetadata[]>(INITIAL_GAMES_CATALOGUE);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');

  // Student Profile state
  const [profile, setProfile] = useState<StudentGamingProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Live Teacher Session state
  const [liveSession, setLiveSession] = useState<LiveGameSession | null>(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [joiningBusy, setJoiningBusy] = useState(false);

  // Active game modal launcher
  const [activeGameForModal, setActiveGameForModal] = useState<GameMetadata | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const studentGrade = student.grade || 'Grade 5';

  // Load student profile & check teacher's live game status
  const refreshArenaData = async () => {
    setLoading(true);
    try {
      // 1. Check live game status
      const liveRes = await fetch('/api/gaming/live-session', { credentials: 'same-origin' }).catch(() => null);
      if (liveRes && liveRes.ok) {
        const liveData = await liveRes.json();
        if (liveData.isLive && liveData.session) {
          setLiveSession(liveData.session);
          // Check if student already in participant list
          const alreadyIn = liveData.session.participants?.some((p: any) => p.studentId === student.id);
          setHasJoined(Boolean(alreadyIn));
        } else {
          setLiveSession(null);
          setHasJoined(false);
        }
      }

      // 2. Fetch student gaming profile
      const profRes = await fetch('/api/gaming/profile', { credentials: 'same-origin' }).catch(() => null);
      if (profRes && profRes.ok) {
        const profData = await profRes.json();
        if (profData.profile) setProfile(profData.profile);
      } else {
        // Fallback profile
        setProfile({
          id: `profile-${student.id}`,
          studentId: student.id,
          studentName: student.name || 'Student Explorer',
          grade: studentGrade,
          totalXp: 350,
          coins: 100,
          level: 2,
          matchesPlayed: 4,
          matchesWon: 2,
          currentStreak: 2,
          highestStreak: 4,
          badges: ['Speed Starter', 'Classroom Racer'],
        });
      }
    } catch (err) {
      console.warn('Gaming Arena refresh note:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshArenaData();

    // Listen to real-time teacher session updates via Socket.io
    const socket: Socket = io({
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socket.on('gaming:live_session_update', (data: any) => {
      if (!data.isLive) {
        setLiveSession(null);
        setHasJoined(false);
        setIsModalOpen(false);
      } else if (data.session) {
        setLiveSession(data.session);
        const alreadyIn = data.session.participants?.some((p: any) => p.studentId === student.id);
        setHasJoined(Boolean(alreadyIn));
      }
    });

    socket.on('gaming:match_started', (data: any) => {
      if (liveSession && (!data.teacherId || data.teacherId === student.teacherId)) {
        setLiveSession((prev) => (prev ? { ...prev, status: 'IN_PROGRESS' } : null));
        // If student joined, open the game launcher automatically!
        if (hasJoined) {
          const game = games.find((g) => g.id === liveSession.gameId) || games[0];
          setActiveGameForModal(game);
          setIsModalOpen(true);
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [student.id, student.teacherId, hasJoined, games, liveSession]);

  // Student joins teacher's live game
  const handleJoinLiveGame = async () => {
    if (!liveSession) return;
    setJoiningBusy(true);
    try {
      const res = await fetch('/api/gaming/student/join-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ roomCode: liveSession.roomCode }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to join game session.');
      }

      setHasJoined(true);
      const game = games.find((g) => g.id === liveSession.gameId) || games[0];
      setActiveGameForModal(game);
      setIsModalOpen(true);

      if (setNotice) {
        setNotice(`✓ Joined ${liveSession.gameName}! Waiting for teacher to start the race.`);
      }
    } catch (err: any) {
      alert(err.message || 'Error joining game.');
    } finally {
      setJoiningBusy(false);
    }
  };

  // Filter catalogue
  const filteredGames = games.filter((g) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || g.name.toLowerCase().includes(q) || g.shortDescription.toLowerCase().includes(q);
    const matchesSub = selectedSubject === 'ALL' || g.subjects.some((s) => s.toUpperCase() === selectedSubject);
    return matchesSearch && matchesSub;
  });

  if (loading && !profile) {
    return (
      <div className="arena-loading-card">
        <RefreshCw size={24} className="spin" style={{ color: '#059669', margin: '0 auto 12px', display: 'block' }} />
        <p>Loading Educational Gaming Arena...</p>
      </div>
    );
  }

  return (
    <div className="arena-container">
      {/* 1. STUDENT GAMIFICATION STATUS BAR */}
      <div className="arena-profile-bar">
        <div className="profile-identity">
          <div className="avatar-box">
            {(student.name || 'S').slice(0, 1).toUpperCase()}
            <span className="lvl-tag">Lvl {profile?.level || 1}</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 className="student-name-text">{student.name || 'Student'}</h2>
              <span className="student-grade-tag">{studentGrade}</span>
              <span className="status-badge qualified">
                <CheckCircle2 size={12} /> Grades 5–10 Arena Qualified
              </span>
            </div>
            <p className="profile-subtext">
              Classroom gaming is initiated by your teacher during live sessions to practice speed mental math.
            </p>
          </div>
        </div>

        <div className="stats-badges-cluster">
          <div className="stat-pill xp-pill">
            <Zap size={16} className="stat-icon" />
            <div>
              <span className="pill-val">{profile?.totalXp?.toLocaleString() || 350}</span>
              <span className="pill-lbl">Total XP</span>
            </div>
          </div>

          <div className="stat-pill coin-pill">
            <Coins size={16} className="stat-icon" />
            <div>
              <span className="pill-val">{profile?.coins?.toLocaleString() || 100}</span>
              <span className="pill-lbl">Coins</span>
            </div>
          </div>

          <div className="stat-pill streak-pill">
            <Flame size={16} className="stat-icon" />
            <div>
              <span className="pill-val">{profile?.currentStreak || 2} Days</span>
              <span className="pill-lbl">Streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TEACHER-GATED LIVE CLASSROOM BANNER */}
      {liveSession ? (
        /* ACTIVE LIVE GAME: TEACHER HAS STARTED A SESSION */
        <div className="student-live-banner active">
          <div className="live-banner-left">
            <div className="live-pulse-badge">
              <span className="live-dot" /> LIVE GAME ACTIVE
            </div>
            <h3 className="live-game-headline">
              Teacher {liveSession.teacherName} started <span>{liveSession.gameName}</span>!
            </h3>
            <p className="live-game-sub">
              Topic: <strong>{liveSession.topic}</strong> · Target: <strong>{liveSession.grade}</strong> · Room: <strong>{liveSession.roomCode}</strong>
            </p>
          </div>

          <div className="live-banner-right">
            {hasJoined ? (
              <button
                className="button button-primary join-game-btn"
                onClick={() => {
                  const game = games.find((g) => g.id === liveSession.gameId) || games[0];
                  setActiveGameForModal(game);
                  setIsModalOpen(true);
                }}
              >
                <Play size={16} fill="currentColor" /> Open Live Match Room
              </button>
            ) : (
              <button
                className="button button-primary join-game-btn pulse-btn"
                onClick={handleJoinLiveGame}
                disabled={joiningBusy}
              >
                <Radio size={16} /> Join Live Match Now
              </button>
            )}
          </div>
        </div>
      ) : (
        /* IDLE: NO GAME STARTED BY TEACHER */
        <div className="student-live-banner idle">
          <div className="idle-content">
            <div className="idle-icon-wrap">
              <Clock size={24} color="#0d9488" />
            </div>
            <div>
              <h3 className="idle-headline">Classroom Game Arena is Idle</h3>
              <p className="idle-desc">
                Your teacher controls access to educational games during class. As soon as your teacher launches <strong>Brain Racers</strong> or <strong>Treasure Island</strong>, a live invitation will appear right here!
              </p>
            </div>
          </div>
          <button
            className="button button-secondary refresh-status-btn"
            onClick={refreshArenaData}
            title="Check if teacher started a game"
          >
            <RefreshCw size={14} /> Check for Live Game
          </button>
        </div>
      )}

      {/* 3. GAME CATALOGUE (CLEAN EDUASHRAM CARDS) */}
      <div className="section-title-bar" style={{ marginTop: '28px' }}>
        <div>
          <h3>Educational Games Catalogue</h3>
          <p className="section-sub">
            Preview the games your teacher can launch during classroom practice sessions.
          </p>
        </div>
        <span className="priority-count">{games.length} Curriculum Games</span>
      </div>

      {/* Filters Bar */}
      <div className="catalogue-filter-bar">
        <div className="search-box">
          <Search size={15} color="#64748b" />
          <input
            type="text"
            className="filter-search-input"
            placeholder="Search games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="subject-pills-row">
          {(['ALL', 'MATHEMATICS', 'SCIENCE', 'ENGLISH', 'LOGIC'] as const).map((sub) => (
            <button
              key={sub}
              className={`sub-pill ${selectedSubject === sub ? 'active' : ''}`}
              onClick={() => setSelectedSubject(sub)}
            >
              {sub === 'ALL' ? 'All Subjects' : sub.charAt(0) + sub.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid with Proper Aspect Ratio and Borders */}
      <div className="arena-cards-grid">
        {filteredGames.map((game) => {
          const isPlayableNow = liveSession && liveSession.gameId === game.id;
          return (
            <div
              key={game.id}
              className={`game-preview-card ${!game.isPriority ? 'is-coming-soon' : ''}`}
            >
              <div className="card-thumb-container">
                <img
                  src={game.coverImage}
                  alt={game.name}
                  className="card-thumb-image"
                />
                <div className="thumb-badges-top">
                  <span className={`status-badge-chip ${game.isPriority ? 'priority' : 'locked'}`}>
                    {game.isPriority ? '★ Priority Release' : '🔒 Stage 6'}
                  </span>
                  <span className="dim-chip">{game.renderingMode}</span>
                </div>
              </div>

              <div className="card-content-area">
                <div className="card-header-row">
                  <h4 className="game-card-title">{game.name}</h4>
                  <span className="grade-band-pill">Grades 5–10</span>
                </div>

                <p className="game-card-desc">{game.shortDescription}</p>

                <div className="game-tags-row">
                  <span className="info-tag">
                    <Users size={12} /> {game.minPlayers === game.maxPlayers ? `${game.minPlayers} Player` : `${game.minPlayers}–${game.maxPlayers} Players`}
                  </span>
                  <span className="info-tag">
                    <Sparkles size={12} /> {game.subjects.join(', ')}
                  </span>
                </div>

                <div className="card-footer-action">
                  {isPlayableNow ? (
                    <button
                      className="button button-primary card-join-btn"
                      onClick={handleJoinLiveGame}
                    >
                      <Play size={14} fill="currentColor" /> Join Live Match
                    </button>
                  ) : game.isPriority ? (
                    <div className="teacher-launch-notice">
                      <Lock size={12} />
                      <span>Unlocked when Teacher starts live session</span>
                    </div>
                  ) : (
                    <div className="coming-soon-notice">
                      <Lock size={12} />
                      <span>In Development (Stage 6)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. REUSABLE GAME LAUNCHER MODAL */}
      <GameLauncherModal
        game={activeGameForModal}
        student={student}
        profile={profile}
        liveSession={liveSession}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGameComplete={(result) => {
          if (setNotice) {
            setNotice(`Match complete! +${result.xpEarned} XP added.`);
          }
          refreshArenaData();
        }}
      />
    </div>
  );
}
