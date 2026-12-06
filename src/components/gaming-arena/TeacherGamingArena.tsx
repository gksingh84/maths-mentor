/**
 * STAGE 1 — TEACHER LIVE CLASSROOM GAMING ARENA
 * Teacher Host Control Center & Live Session Orchestrator
 */

import { useState, useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  Gamepad2,
  Play,
  Users,
  Trophy,
  RefreshCw,
  Copy,
  Check,
  Flame,
  Radio,
  Sparkles,
} from 'lucide-react';
import type { GameMetadata, LiveGameSession } from './types';
import { INITIAL_GAMES_CATALOGUE } from './gameRegistry';
import './gamingArena.css';

interface TeacherGamingArenaProps {
  teacher: {
    id?: string;
    name?: string;
    email?: string;
  };
  setNotice?: (msg: string) => void;
}

export function TeacherGamingArena({ teacher: _teacher, setNotice }: TeacherGamingArenaProps) {
  // Available games catalogue
  const [games] = useState<GameMetadata[]>(INITIAL_GAMES_CATALOGUE);
  const [selectedGame] = useState<GameMetadata>(INITIAL_GAMES_CATALOGUE[0]);

  // Session configuration
  const [targetGrade, setTargetGrade] = useState<string>('Grade 5');
  const [selectedSubject, setSelectedSubject] = useState<string>('Mathematics');
  const [selectedTopic, setSelectedTopic] = useState<string>('Mental Speed Arithmetic & Multiplications');
  const [useAiQuestions, setUseAiQuestions] = useState<boolean>(true);

  // AI Generated Questions state for preview and live match attachment
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [showQuestionsPreview, setShowQuestionsPreview] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  // Live session state
  const [liveSession, setLiveSession] = useState<LiveGameSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Check active live session on load
  const loadLiveSessionStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gaming/live-session', { credentials: 'same-origin' });
      if (res.ok) {
        const data = await res.json();
        if (data.isLive && data.session) {
          setLiveSession(data.session);
        } else {
          setLiveSession(null);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch live game session:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLiveSessionStatus();

    // Connect to Socket.io for live classroom game events
    const socket: Socket = io({
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socket.on('gaming:student_joined', (data: any) => {
      if (data?.participants) {
        setLiveSession((prev) => (prev ? { ...prev, participants: data.participants } : null));
      }
    });

    socket.on('gaming:score_updated', (data: any) => {
      if (data?.participants) {
        setLiveSession((prev) => (prev ? { ...prev, participants: data.participants } : null));
      }
    });

    socket.on('gaming:live_session_update', (data: any) => {
      if (!data.isLive) {
        setLiveSession(null);
      } else if (data.session) {
        setLiveSession(data.session);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Pre-generate questions using the core AI Quiz Module
  const handleGenerateWithAI = async () => {
    if (!selectedTopic.trim()) {
      alert('Please enter a curriculum topic first.');
      return;
    }
    setIsGeneratingAI(true);
    setAiError('');
    try {
      const res = await fetch('/api/gaming/teacher/generate-ai-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          grade: targetGrade,
          subject: selectedSubject,
          topic: selectedTopic,
          gameName: selectedGame.name,
          count: 15,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate questions.');
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setGeneratedQuestions(data.questions);
        setShowQuestionsPreview(true);
        if (setNotice) {
          setNotice(`✨ Generated ${data.questions.length} AI questions for "${selectedTopic}" via AI Quiz Module!`);
        }
      } else {
        throw new Error('AI generation did not return questions.');
      }
    } catch (err: any) {
      setAiError(err.message || 'Error generating questions.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Launch live classroom game
  const handleStartSession = async (gameToStart?: GameMetadata) => {
    const game = gameToStart || selectedGame;
    setActionBusy(true);
    try {
      const res = await fetch('/api/gaming/teacher/start-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          gameId: game.id,
          grade: targetGrade,
          subject: selectedSubject || game.subjects[0] || 'Mathematics',
          topic: selectedTopic,
          useAi: useAiQuestions,
          questions: generatedQuestions.length > 0 ? generatedQuestions : undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to start game session.');
      }

      const data = await res.json();
      setLiveSession(data.session);
      if (setNotice) {
        setNotice(`🚀 Live Room ${data.session.roomCode} opened for ${game.name}! Connected students can now join.`);
      }
    } catch (err: any) {
      alert(err.message || 'Error launching session.');
    } finally {
      setActionBusy(false);
    }
  };

  // Trigger match start (countdown / race begin)
  const handleTriggerMatch = async () => {
    if (!liveSession) return;
    setActionBusy(true);
    try {
      const res = await fetch('/api/gaming/teacher/trigger-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
      });

      if (res.ok) {
        const data = await res.json();
        setLiveSession(data.session);
        if (setNotice) setNotice('🏁 Match started! Race is live on student screens.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to start match.');
    } finally {
      setActionBusy(false);
    }
  };

  // End live classroom game session
  const handleEndSession = async () => {
    if (!window.confirm('Are you sure you want to end this live classroom game? All students will be returned to the normal classroom.')) {
      return;
    }
    setActionBusy(true);
    try {
      const res = await fetch('/api/gaming/teacher/end-session', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (res.ok) {
        setLiveSession(null);
        if (setNotice) setNotice('Live classroom game ended.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to end session.');
    } finally {
      setActionBusy(false);
    }
  };

  // Copy Room Code helper
  const copyRoomCode = () => {
    if (!liveSession) return;
    navigator.clipboard.writeText(liveSession.roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="arena-loading-card">
        <RefreshCw size={24} className="spin" style={{ color: '#059669', margin: '0 auto 12px', display: 'block' }} />
        <p>Loading Classroom Game Arena...</p>
      </div>
    );
  }

  return (
    <div className="arena-container">
      {/* 1. TOP HEADER & LIVE STATUS */}
      <div className="arena-header-card">
        <div className="arena-header-left">
          <div className="arena-header-icon-box">
            <Gamepad2 size={24} color="#059669" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 className="arena-title">Classroom Game Arena</h2>
              {liveSession ? (
                <span className="live-pill active">
                  <span className="live-dot" /> LIVE IN CLASS
                </span>
              ) : (
                <span className="live-pill idle">NO ACTIVE GAME</span>
              )}
            </div>
            <p className="arena-subtitle">
              Teacher-controlled educational gaming for engaging students during class. You launch the game, and students join in real time.
            </p>
          </div>
        </div>

        <div className="arena-header-right">
          {liveSession ? (
            <button
              className="button button-danger"
              style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={handleEndSession}
              disabled={actionBusy}
            >
              <Radio size={15} /> End Classroom Game
            </button>
          ) : (
            <button
              className="button button-secondary"
              style={{ padding: '8px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={loadLiveSessionStatus}
            >
              <RefreshCw size={14} /> Refresh Status
            </button>
          )}
        </div>
      </div>

      {/* 2. IF LIVE SESSION IS ACTIVE: SHOW TEACHER HOST CONTROL ROOM */}
      {liveSession ? (
        <div className="host-room-card">
          <div className="host-room-topbar">
            <div>
              <span className="host-badge">HOST CONTROL ROOM</span>
              <h3 className="host-game-title">
                {liveSession.gameName}
                <span className="host-grade-pill">{liveSession.grade}</span>
                <span className="host-topic-pill">{liveSession.topic}</span>
                {liveSession.isAiGenerated && (
                  <span className="host-topic-pill" style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                    <Sparkles size={13} color="#059669" /> AI Generated ({liveSession.aiQuestions?.length || 15} Qs)
                  </span>
                )}
              </h3>
            </div>

            <div className="room-code-box">
              <span className="room-code-label">ROOM CODE FOR STUDENTS</span>
              <div className="room-code-display">
                <span className="room-code-val">{liveSession.roomCode}</span>
                <button
                  type="button"
                  className="copy-code-btn"
                  onClick={copyRoomCode}
                  title="Copy room code"
                >
                  {copied ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Lobby Status & Start Controls */}
          <div className="host-controls-panel">
            <div className="host-status-info">
              <div className="status-stat">
                <span className="stat-label">Students Joined:</span>
                <strong className="stat-num">{liveSession.participants.length}</strong>
              </div>
              <div className="status-stat">
                <span className="stat-label">Match Status:</span>
                <span className={`status-badge-val ${liveSession.status.toLowerCase()}`}>
                  {liveSession.status === 'LOBBY' ? '⏳ Waiting to Start' : '🏎️ Race in Progress'}
                </span>
              </div>
            </div>

            <div className="host-action-buttons">
              {liveSession.status === 'LOBBY' ? (
                <button
                  className="button button-primary start-match-btn"
                  onClick={handleTriggerMatch}
                  disabled={actionBusy}
                >
                  <Play size={18} fill="currentColor" /> Start Race / Match for Students
                </button>
              ) : (
                <button
                  className="button button-secondary match-running-btn"
                  disabled
                >
                  <Flame size={16} color="#f59e0b" /> Match In Progress
                </button>
              )}
            </div>
          </div>

          {/* Joined Students Grid */}
          <div className="joined-students-section">
            <h4 className="joined-title">
              <Users size={16} /> Joined Students ({liveSession.participants.length})
            </h4>

            {liveSession.participants.length === 0 ? (
              <div className="empty-lobby-box">
                <p>Waiting for students to join... Tell students to click <strong>"Gaming Arena"</strong> on their dashboard to enter.</p>
              </div>
            ) : (
              <div className="joined-students-grid">
                {liveSession.participants.map((p) => (
                  <div key={p.studentId} className="joined-student-pill">
                    <div className="student-avatar-circle">
                      {p.studentName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="student-pill-details">
                      <strong>{p.studentName}</strong>
                      <span>{p.grade} · Score: {p.score}</span>
                    </div>
                    <span className="ready-indicator" title="Joined & Ready">✓ Ready</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* 3. IF NO ACTIVE SESSION: TEACHER GAME LAUNCHER & CONFIGURATION */
        <>
          {/* Quick Launch Hero Section */}
          <div className="teacher-launch-banner">
            <div className="launch-banner-content">
              <span className="launch-tag">Ready for Class Engagement</span>
              <h3 className="launch-heading">Select a Game to Launch for Your Class</h3>
              <p className="launch-sub">
                Students cannot play on their own during study time. Once you launch a session here, an interactive invitation appears on their screens.
              </p>

              {/* Configuration Bar */}
              <div className="launch-config-bar">
                <div className="config-item">
                  <label>Target Grade:</label>
                  <select
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value)}
                    className="arena-select"
                  >
                    <option value="Grade 5">Grade 5</option>
                    <option value="Grade 6">Grade 6</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                    <option value="ALL">All Grades (Grades 5–10)</option>
                  </select>
                </div>

                <div className="config-item">
                  <label>Subject:</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="arena-select"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="English">English</option>
                    <option value="Logic">Logic</option>
                  </select>
                </div>

                <div className="config-item topic-item" style={{ flex: 1, minWidth: '320px' }}>
                  <label>Curriculum Topic of Your Choice:</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="arena-select"
                        style={{ flex: 1, minWidth: '220px' }}
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                        placeholder="Type any topic (e.g., Quadratic Equations, Acids & Bases, Circles...)"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateWithAI}
                        disabled={isGeneratingAI}
                        style={{
                          background: '#059669',
                          border: '1px solid #10b981',
                          color: '#ffffff',
                          borderRadius: '8px',
                          padding: '7px 14px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          whiteSpace: 'nowrap',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        }}
                      >
                        {isGeneratingAI ? <RefreshCw size={14} className="spin" /> : <Sparkles size={14} />}
                        <span>{isGeneratingAI ? 'Generating...' : 'Generate with AI Quiz'}</span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center' }}>Quick Suggestions:</span>
                      {[
                        'Quadratic Equations',
                        'Linear Equations in Two Variables',
                        'Arithmetic Progressions',
                        'Acids, Bases and Salts',
                        'Life Processes & Nutrition',
                        'Light - Reflection & Refraction',
                        'Fractions & Decimals',
                        'Active & Passive Voice',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSelectedTopic(preset)}
                          style={{
                            fontSize: '11px',
                            padding: '3px 9px',
                            borderRadius: '12px',
                            border: selectedTopic === preset ? '1px solid #10b981' : '1px solid #cbd5e1',
                            background: selectedTopic === preset ? '#ecfdf5' : '#f8fafc',
                            color: selectedTopic === preset ? '#047857' : '#475569',
                            cursor: 'pointer',
                            fontWeight: selectedTopic === preset ? 600 : 400,
                          }}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Notice if any */}
              {aiError && (
                <div style={{ marginTop: '10px', background: '#fef2f2', border: '1px solid #f87171', color: '#991b1b', borderRadius: '10px', padding: '8px 14px', fontSize: '12.5px' }}>
                  ⚠️ {aiError}
                </div>
              )}

              {/* Questions Preview Box if generated */}
              {generatedQuestions.length > 0 && (
                <div style={{
                  marginTop: '12px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #10b981',
                  borderRadius: '12px',
                  padding: '12px 18px',
                  color: '#065f46',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Check size={18} color="#10b981" />
                      <strong style={{ fontSize: '13.5px' }}>
                        {generatedQuestions.length} AI Questions Ready for "{selectedTopic}" ({selectedSubject} · {targetGrade})
                      </strong>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="button button-secondary"
                        style={{ fontSize: '12px', padding: '4px 12px' }}
                        onClick={() => setShowQuestionsPreview(!showQuestionsPreview)}
                      >
                        {showQuestionsPreview ? 'Hide Questions' : `View ${generatedQuestions.length} Questions`}
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        style={{ fontSize: '12px', padding: '4px 12px' }}
                        onClick={handleGenerateWithAI}
                        disabled={isGeneratingAI}
                      >
                        Regenerate
                      </button>
                    </div>
                  </div>

                  {showQuestionsPreview && (
                    <div style={{
                      marginTop: '12px',
                      maxHeight: '260px',
                      overflowY: 'auto',
                      background: '#f8fafc',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                    }}>
                      {generatedQuestions.map((q, idx) => (
                        <div key={idx} style={{ marginBottom: '12px', paddingBottom: '10px', borderBottom: idx < generatedQuestions.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a', marginBottom: '6px' }}>
                            {idx + 1}. {q.question}
                          </strong>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6px' }}>
                            {q.options.map((opt: string, i: number) => {
                              const isAns = String(opt).trim().toLowerCase() === String(q.answer).trim().toLowerCase();
                              return (
                                <div
                                  key={i}
                                  style={{
                                    fontSize: '12px',
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    background: isAns ? '#ecfdf5' : '#ffffff',
                                    border: isAns ? '1px solid #10b981' : '1px solid #cbd5e1',
                                    color: isAns ? '#047857' : '#334155',
                                    fontWeight: isAns ? 700 : 400,
                                  }}
                                >
                                  {isAns ? '✓ ' : ''}{opt}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* AI Generation Mode Indicator / Toggle */}
              <div style={{
                marginTop: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                background: 'rgba(0, 0, 0, 0.22)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                padding: '10px 16px',
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  margin: 0,
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#ffffff',
                }}>
                  <input
                    type="checkbox"
                    checked={useAiQuestions}
                    onChange={(e) => setUseAiQuestions(e.target.checked)}
                    style={{
                      width: '18px',
                      height: '18px',
                      accentColor: '#10b981',
                      cursor: 'pointer',
                    }}
                  />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={16} color="#34d399" /> Generate Game Questions with AI Quiz Module
                  </span>
                </label>

                <div style={{ fontSize: '12px', color: '#a7f3d0' }}>
                  {useAiQuestions
                    ? '⚡ Generates 15 rapid-fire questions tailored strictly to your Grade & Topic via AI Quiz Module'
                    : '🔄 Using procedural mental math calculations'}
                </div>
              </div>
            </div>
          </div>

          {/* Games Selection Cards */}
          <div className="section-title-bar">
            <h3>Release Priority Games (Available to Host)</h3>
            <span className="priority-count">2 Priority Releases</span>
          </div>

          <div className="arena-cards-grid">
            {games
              .filter((g) => g.isPriority)
              .map((game) => (
                <div key={game.id} className="game-host-card">
                  <div className="card-image-wrap">
                    <img
                      src={game.coverImage}
                      alt={game.name}
                      className="game-cover-img"
                    />
                    <div className="image-overlay-badges">
                      <span className="game-type-badge">{game.gameType}</span>
                      <span className="game-dim-badge">{game.renderingMode}</span>
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="card-title-row">
                      <h4 className="game-name">{game.name}</h4>
                      <span className="grade-badge">Grades 5–10</span>
                    </div>

                    <p className="game-desc">{game.shortDescription}</p>

                    <div className="game-meta-tags">
                      <span className="meta-tag">
                        <Users size={12} /> {game.minPlayers === game.maxPlayers ? `${game.minPlayers} Player` : `${game.minPlayers}–${game.maxPlayers} Players`}
                      </span>
                      <span className="meta-tag">
                        <Trophy size={12} /> Live Classroom Battle
                      </span>
                    </div>

                    <div className="card-action-bar">
                      <button
                        className="button button-primary host-game-btn"
                        onClick={() => handleStartSession(game)}
                        disabled={actionBusy}
                      >
                        <Play size={15} fill="currentColor" /> Launch Game for Class
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* Upcoming Games Catalogue Preview */}
          <div className="section-title-bar" style={{ marginTop: '36px' }}>
            <h3>Upcoming Educational Games Catalogue (Locked)</h3>
            <span className="priority-count">Planned for Stage 6</span>
          </div>

          <div className="arena-cards-grid locked-grid">
            {games
              .filter((g) => !g.isPriority)
              .map((game) => (
                <div key={game.id} className="game-host-card is-locked">
                  <div className="card-image-wrap">
                    <img
                      src={game.coverImage}
                      alt={game.name}
                      className="game-cover-img locked-img"
                    />
                    <div className="image-overlay-badges">
                      <span className="game-locked-badge">🔒 Coming Soon</span>
                    </div>
                  </div>

                  <div className="card-body">
                    <h4 className="game-name">{game.name}</h4>
                    <p className="game-desc">{game.shortDescription}</p>
                    <div className="card-action-bar">
                      <span className="locked-note">In Development (Stage 6)</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
