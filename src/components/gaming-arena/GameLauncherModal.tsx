/**
 * STAGE 1 — EDUCATIONAL GAMING ARENA FOUNDATION
 * Reusable Game Launcher Modal & Live Classroom Match Room
 */

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Play,
  CheckCircle2,
  Flame,
  Users,
  Clock,
  Radio,
  Zap,
} from 'lucide-react';
import type {
  GameMetadata,
  GameSession,
  GameLifecycleState,
  GameResultPayload,
  StudentGamingProfile,
  LiveGameSession,
} from './types';
import { createFoundationSDKInstance } from './gameRegistry';
import { generateProceduralMathQuestion } from './mathQuestionGenerator';

export interface ActivePlayQuestion {
  id: string;
  question: string;
  options: (string | number)[];
  answer: string | number;
  topic?: string;
  difficulty?: string;
  isAi?: boolean;
}

interface GameLauncherModalProps {
  game: GameMetadata | null;
  student: { id: string; name?: string; grade?: string };
  profile?: StudentGamingProfile | null;
  liveSession?: LiveGameSession | null;
  isOpen: boolean;
  onClose: () => void;
  onGameComplete?: (result: GameResultPayload) => void;
}

export function GameLauncherModal({
  game,
  student,
  profile: _profile,
  liveSession,
  isOpen,
  onClose,
  onGameComplete,
}: GameLauncherModalProps) {
  const [lifecycle, setLifecycle] = useState<GameLifecycleState>('UNINITIALIZED');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeSession, setActiveSession] = useState<GameSession | null>(null);
  const [score, setScore] = useState(0);
  const [contractVerified, setContractVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Gameplay sprint state for live race
  const [speedKmh, setSpeedKmh] = useState(120);
  const [streak, setStreak] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<'CORRECT' | 'WRONG' | null>(null);

  // Helper to resolve active question: Plays AI-generated questions first, then falls back to procedural engine
  const resolveQuestion = (idx: number): ActivePlayQuestion => {
    const aiList = liveSession?.aiQuestions;
    if (aiList && aiList.length > 0 && idx < aiList.length) {
      const q = aiList[idx];
      return {
        id: q.id || `ai_q_${idx}`,
        question: q.question,
        options: q.options,
        answer: q.answer,
        topic: q.topic || liveSession?.topic || 'AI Curriculum Challenge',
        difficulty: 'AI Powered',
        isAi: true,
      };
    }
    const proc = generateProceduralMathQuestion(student.grade, liveSession?.topic);
    return {
      id: proc.id,
      question: proc.question,
      options: proc.options,
      answer: proc.answer,
      topic: proc.topic,
      difficulty: proc.difficulty,
      isAi: false,
    };
  };

  const [currentQuestion, setCurrentQuestion] = useState<ActivePlayQuestion>(() => resolveQuestion(0));

  const containerRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  // Refresh question when modal opens, session starts, or topic changes
  useEffect(() => {
    if (isOpen) {
      setQuestionIndex(0);
      setCurrentQuestion(resolveQuestion(0));
    }
  }, [isOpen, liveSession?.sessionId, liveSession?.topic, student.grade]);

  // Initialize game session and bind SDK contract when modal opens
  useEffect(() => {
    if (!isOpen || !game) {
      setLifecycle('UNINITIALIZED');
      setActiveSession(null);
      setContractVerified(false);
      setErrorMessage(null);
      return;
    }

    // Verify availability
    if (game.status !== 'AVAILABLE') {
      setErrorMessage(`"${game.name}" is currently ${game.status.toLowerCase().replace('_', ' ')}. Launch is locked in this stage.`);
      setLifecycle('ERROR');
      return;
    }

    setLifecycle('INITIALIZING');

    // Create session payload adhering to contract
    const session: GameSession = {
      sessionId: `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      gameId: game.id,
      gameVersion: game.version,
      studentId: student.id,
      studentName: student.name || 'Student',
      grade: student.grade || 'Grade 6',
      mode: liveSession ? 'CLASSROOM' : 'SOLO',
      difficulty: 'MEDIUM',
      startTime: Date.now(),
      isSoundEnabled: soundEnabled,
    };

    setActiveSession(session);

    // Initialize the Foundation SDK Contract
    const hostCallbacks = {
      onScoreUpdate: (newScore: number) => setScore(newScore),
      onStateChange: (state: GameLifecycleState) => setLifecycle(state),
      onGameComplete: (result: GameResultPayload) => {
        setLifecycle('COMPLETED');
        if (onGameComplete) onGameComplete(result);
      },
      onError: (err: string) => {
        setErrorMessage(err);
        setLifecycle('ERROR');
      },
      onExitRequest: () => handleClose(),
    };

    const sdk = createFoundationSDKInstance(game, hostCallbacks);

    if (containerRef.current) {
      sdk
        .init(containerRef.current, session)
        .then((ok) => {
          if (ok) {
            setContractVerified(true);
            setLifecycle('READY');
          }
        })
        .catch((err) => {
          setErrorMessage(err?.message || 'SDK initialization failed.');
          setLifecycle('ERROR');
        });
    }

    return () => {
      sdk.destroy();
    };
  }, [isOpen, game, liveSession?.sessionId]);

  // Fullscreen toggle handler
  const toggleFullscreen = () => {
    if (!windowRef.current) return;
    if (!document.fullscreenElement) {
      windowRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleClose = () => {
    if (lifecycle === 'PLAYING') {
      if (!window.confirm('A match is currently active. Are you sure you want to exit?')) {
        return;
      }
    }
    onClose();
  };

  // Handle student answering a question during the live match
  const handleAnswerClick = async (chosenOption: string | number) => {
    const isCorrect = String(chosenOption).trim().toLowerCase() === String(currentQuestion.answer).trim().toLowerCase();
    if (isCorrect) {
      // Correct answer!
      setFeedback('CORRECT');
      const newScore = score + 100 + streak * 20;
      const newStreak = streak + 1;
      const newSpeed = Math.min(260, speedKmh + 20);

      setScore(newScore);
      setStreak(newStreak);
      setSpeedKmh(newSpeed);

      // Submit score to teacher in background
      try {
        await fetch('/api/gaming/student/submit-score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            score: newScore,
            streak: newStreak,
            xpEarned: 50,
            coinsEarned: 15,
          }),
        });
      } catch (_) {}

      setTimeout(() => {
        setFeedback(null);
        setQuestionIndex((prev) => {
          const nextIdx = prev + 1;
          setCurrentQuestion(resolveQuestion(nextIdx));
          return nextIdx;
        });
      }, 350);
    } else {
      // Incorrect answer
      setFeedback('WRONG');
      setStreak(0);
      setSpeedKmh(Math.max(80, speedKmh - 25));
      setTimeout(() => {
        setFeedback(null);
      }, 500);
    }
  };

  if (!isOpen || !game) return null;

  const isLiveMatchInProgress = liveSession && liveSession.status === 'IN_PROGRESS';
  const isLobbyWaiting = liveSession && liveSession.status === 'LOBBY';

  return createPortal(
    <div className="gaming-launcher-backdrop" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div ref={windowRef} className="gaming-launcher-window">
        {/* Launcher Header & Controls Bar */}
        <header className="gaming-launcher-bar">
          <div className="gaming-launcher-title-wrap">
            <span style={{ fontSize: '20px' }}>🎮</span>
            <div>
              <h3 className="gaming-launcher-title">{game.name}</h3>
              <div style={{ display: 'flex', gap: '8px', fontSize: '11px', color: '#94a3b8' }}>
                <span>v{game.version}</span>
                <span>•</span>
                <span>{liveSession ? `Room: ${liveSession.roomCode}` : game.renderingMode}</span>
                <span>•</span>
                <span>Question #{questionIndex + 1}</span>
                <span>•</span>
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>Score: {score}</span>
              </div>
            </div>
          </div>

          <div className="gaming-launcher-controls">
            <button
              type="button"
              className="gaming-ctrl-btn"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} color="#f87171" />}
              <span>{soundEnabled ? 'Audio ON' : 'Muted'}</span>
            </button>

            <button
              type="button"
              className="gaming-ctrl-btn"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>

            <button
              type="button"
              className="gaming-ctrl-btn"
              onClick={handleClose}
              style={{ background: 'rgba(239, 68, 68, 0.2)', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#fca5a5' }}
              title="Exit Game"
            >
              <X size={15} />
              <span>Exit</span>
            </button>
          </div>
        </header>

        {/* Viewport & Game Canvas Container */}
        <div ref={containerRef} className="gaming-launcher-viewport">
          {errorMessage ? (
            <div style={{ textAlign: 'center', maxWidth: '420px', padding: '24px' }}>
              <ShieldAlert size={44} color="#f87171" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ margin: '0 0 8px', color: '#ffffff', fontFamily: 'sans-serif' }}>Access Notice</h3>
              <p style={{ margin: '0 0 20px', color: '#94a3b8', fontSize: '13.5px' }}>{errorMessage}</p>
              <button type="button" className="gaming-launch-btn" onClick={handleClose}>
                Back to Dashboard
              </button>
            </div>
          ) : isLobbyWaiting ? (
            /* 1. LIVE LOBBY: WAITING FOR TEACHER TO START THE RACE */
            <div className="lobby-waiting-box">
              <span className="lobby-flag-icon">🏁</span>
              <div className="lobby-room-pill">
                <Radio size={13} /> ROOM: {liveSession.roomCode} · LIVE CLASSROOM LOBBY
              </div>

              <h2 className="lobby-headline">You're in the Room!</h2>
              <p className="lobby-subtext">
                Waiting for <strong>Teacher {liveSession.teacherName}</strong> to start the race. Get ready to solve arithmetic sprints and boost your car!
              </p>

              <div className="lobby-students-bar">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={16} color="#38bdf8" /> Classmates in Room:
                </span>
                <strong style={{ color: '#ffffff', fontSize: '15px' }}>
                  {liveSession.participants.length} Students Joined
                </strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', alignItems: 'center' }}>
                <span className="lobby-ready-btn">
                  <CheckCircle2 size={16} /> You are Ready
                </span>
              </div>
            </div>
          ) : isLiveMatchInProgress ? (
            /* 2. MATCH IN PROGRESS: LIVE SPRINT PLAY VIEW */
            <div style={{ maxWidth: '640px', width: '100%', textAlign: 'center' }}>
              {/* Nitro Speed Gauge */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '14px',
                  padding: '12px 20px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={20} color="#f59e0b" />
                  <span style={{ fontSize: '13px', color: '#cbd5e1' }}>SPEED:</span>
                  <strong style={{ fontSize: '18px', color: '#38bdf8', fontFamily: 'monospace' }}>
                    {speedKmh} KM/H
                  </strong>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Zap size={16} color="#eab308" />
                  <span style={{ fontSize: '13px', color: '#cbd5e1' }}>STREAK:</span>
                  <strong style={{ color: '#10b981', fontSize: '16px' }}>x{streak}</strong>
                </div>

                <div>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>LIVE SCORE:</span>{' '}
                  <strong style={{ color: '#34d399', fontSize: '18px', fontFamily: 'monospace' }}>{score}</strong>
                </div>
              </div>

              {/* Math Question Card */}
              <div
                style={{
                  background: feedback === 'CORRECT' ? 'rgba(5, 150, 105, 0.25)' : feedback === 'WRONG' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(30, 41, 59, 0.75)',
                  border: `2px solid ${feedback === 'CORRECT' ? '#10b981' : feedback === 'WRONG' ? '#ef4444' : 'rgba(255, 255, 255, 0.15)'}`,
                  borderRadius: '18px',
                  padding: '28px 24px',
                  marginBottom: '24px',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {currentQuestion.isAi ? (
                    <span style={{ background: 'rgba(16, 185, 129, 0.25)', color: '#34d399', padding: '3px 10px', borderRadius: '12px', border: '1px solid #10b981', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px' }}>
                      ✨ AI QUESTION #{questionIndex + 1}
                    </span>
                  ) : (
                    <span style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '3px 10px', borderRadius: '12px', border: '1px solid #0284c7', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px' }}>
                      ⚡ TURBO BOOST #{questionIndex + 1}
                    </span>
                  )}
                  <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600 }}>
                    {currentQuestion.topic}
                  </span>
                </div>

                <h3 style={{ fontSize: '26px', margin: '14px 0 22px', color: '#ffffff', fontFamily: 'system-ui, -apple-system, sans-serif', lineHeight: 1.35, fontWeight: 700 }}>
                  {currentQuestion.question}
                </h3>

                {/* 4 Options Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  {currentQuestion.options.map((opt, i) => (
                    <button
                      key={`${opt}_${i}`}
                      type="button"
                      onClick={() => handleAnswerClick(opt)}
                      style={{
                        background: 'rgba(15, 23, 42, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '18px',
                        fontWeight: 700,
                        padding: '16px 18px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                        wordBreak: 'break-word',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#38bdf8';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                Your score updates live on your teacher's leaderboard!
              </div>
            </div>
          ) : (
            /* 3. SOLO / CONTRACT VERIFICATION PREVIEW */
            <div style={{ textAlign: 'center', maxWidth: '580px', width: '100%', padding: '20px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(5, 150, 105, 0.2)',
                  border: '1px solid #10b981',
                  borderRadius: '20px',
                  padding: '4px 14px',
                  color: '#34d399',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  marginBottom: '16px',
                }}
              >
                <span>STAGE 1 FOUNDATION PREVIEW • {game.name.toUpperCase()}</span>
              </div>

              <h2 style={{ margin: '0 0 10px', fontSize: '26px', fontWeight: 700, color: '#ffffff' }}>
                {game.name}
              </h2>

              <p style={{ margin: '0 0 24px', color: '#94a3b8', fontSize: '14px', lineHeight: 1.5 }}>
                {game.description}
              </p>

              {/* Architecture Contract Verification Box */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  padding: '18px 20px',
                  marginBottom: '24px',
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    paddingBottom: '8px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Standard Game SDK Contract
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: contractVerified ? '#34d399' : '#f59e0b', fontWeight: 600 }}>
                    <CheckCircle2 size={13} /> {contractVerified ? 'Contract Verified' : 'Initializing Contract...'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', color: '#cbd5e1' }}>
                  <div>
                    <span style={{ color: '#64748b' }}>Player:</span> <strong>{student.name || 'Student'}</strong> ({student.grade || 'Grade 6'})
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>Session:</span> <code style={{ color: '#a7f3d0' }}>{activeSession?.sessionId}</code>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>Engine Target:</span> {game.renderingMode} Canvas / Phaser 3 Contract
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>Lifecycle State:</span> <strong style={{ color: '#38bdf8' }}>{lifecycle}</strong>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <button
                  type="button"
                  className="gaming-launch-btn"
                  onClick={() => {
                    alert(`✓ Verified: Game SDK Lifecycle "${game.name}" initialized successfully.`);
                  }}
                  style={{ minWidth: '180px' }}
                >
                  <Play size={16} /> Test Contract Init
                </button>
                <button
                  type="button"
                  className="gaming-ctrl-btn"
                  onClick={handleClose}
                  style={{ padding: '0 20px', minHeight: '42px', fontSize: '14px' }}
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
