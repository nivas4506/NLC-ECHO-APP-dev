import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/DrumSimulator.module.css'

const DrumSimulatorPage = () => {
  const [activeDrums, setActiveDrums] = useState(new Set());
  const [tempo, setTempo] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [selectedKit, setSelectedKit] = useState('acoustic');
  const [selectedPattern, setSelectedPattern] = useState('rock');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Drum kit configurations
  const drumKits = {
    acoustic: {
      name: 'Acoustic Kit',
      sounds: {
        kick: { freq: 60, type: 'sine', decay: 0.3 },
        snare: { freq: 200, type: 'noise', decay: 0.2 },
        hihat: { freq: 8000, type: 'noise', decay: 0.1 },
        tom1: { freq: 150, type: 'sine', decay: 0.25 },
        tom2: { freq: 120, type: 'sine', decay: 0.3 },
        crash: { freq: 1000, type: 'noise', decay: 0.8 },
        ride: { freq: 1200, type: 'noise', decay: 0.4 }
      }
    },
    electronic: {
      name: 'Electronic Kit',
      sounds: {
        kick: { freq: 80, type: 'sawtooth', decay: 0.2 },
        snare: { freq: 300, type: 'sawtooth', decay: 0.15 },
        hihat: { freq: 6000, type: 'noise', decay: 0.08 },
        tom1: { freq: 200, type: 'sawtooth', decay: 0.2 },
        tom2: { freq: 160, type: 'sawtooth', decay: 0.25 },
        crash: { freq: 2000, type: 'noise', decay: 0.6 },
        ride: { freq: 1500, type: 'noise', decay: 0.3 }
      }
    }
  };

  // Predefined rhythm patterns
  const patterns = {
    rock: {
      name: 'Rock Beat',
      pattern: [
        { kick: true, snare: false, hihat: true },
        { kick: false, snare: false, hihat: true },
        { kick: true, snare: true, hihat: true },
        { kick: false, snare: false, hihat: true }
      ]
    },
    jazz: {
      name: 'Jazz Swing',
      pattern: [
        { kick: true, snare: false, hihat: true, ride: true },
        { kick: false, snare: true, hihat: false, ride: true },
        { kick: true, snare: false, hihat: true, ride: false },
        { kick: false, snare: true, hihat: false, ride: true }
      ]
    },
    electronic: {
      name: 'Electronic',
      pattern: [
        { kick: true, snare: false, hihat: true },
        { kick: false, snare: true, hihat: false },
        { kick: true, snare: false, hihat: true },
        { kick: false, snare: false, hihat: true }
      ]
    }
  };

  useEffect(() => {
    // Check authentication status
    const authStatus = localStorage.getItem('isAuthenticated');
    const userData = localStorage.getItem('user');

    if (authStatus === 'true' && userData) {
      setIsAuthenticated(true);
    } else {
      // Redirect to login if not authenticated
      router.push('/login');
      return;
    }

    setLoading(false);
  }, [router]);

  const playDrumSound = useCallback((drumType) => {
    const kit = drumKits[selectedKit];
    const sound = kit.sounds[drumType];

    if (!sound) return;

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    let oscillator, gainNode, filterNode;

    if (sound.type === 'noise') {
      // Generate noise for cymbals and snare
      const bufferSize = audioContext.sampleRate * sound.decay;
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = audioContext.createBufferSource();
      whiteNoise.buffer = buffer;

      gainNode = audioContext.createGain();
      whiteNoise.connect(gainNode);
      gainNode.connect(audioContext.destination);

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.decay);

      whiteNoise.start(audioContext.currentTime);
    } else {
      // Generate tone for drums
      oscillator = audioContext.createOscillator();
      gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(sound.freq, audioContext.currentTime);
      oscillator.type = sound.type;

      gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.decay);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + sound.decay);
    }

    setActiveDrums(prev => new Set([...prev, drumType]));
    setTimeout(() => {
      setActiveDrums(prev => {
        const newSet = new Set(prev);
        newSet.delete(drumType);
        return newSet;
      });
    }, sound.decay * 1000);
  }, [selectedKit]);

  const playPattern = useCallback(() => {
    if (!isPlaying) return;

    const pattern = patterns[selectedPattern];
    if (!pattern) return;

    const currentStep = pattern.pattern[currentBeat];
    Object.entries(currentStep).forEach(([drum, shouldPlay]) => {
      if (shouldPlay) {
        playDrumSound(drum);
      }
    });

    setCurrentBeat((currentBeat + 1) % pattern.pattern.length);
  }, [isPlaying, currentBeat, selectedPattern, playDrumSound]);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      const intervalMs = (60 / tempo) * 1000 / 2; // Divide by 2 for eighth notes
      interval = setInterval(playPattern, intervalMs);
    }
    return () => clearInterval(interval);
  }, [isPlaying, tempo, playPattern]);

  const drumLayout = [
    { id: 'crash', name: 'Crash', x: 10, y: 20, size: 'large' },
    { id: 'ride', name: 'Ride', x: 25, y: 15, size: 'large' },
    { id: 'hihat', name: 'Hi-Hat', x: 40, y: 25, size: 'medium' },
    { id: 'tom1', name: 'High Tom', x: 60, y: 20, size: 'medium' },
    { id: 'tom2', name: 'Low Tom', x: 75, y: 35, size: 'medium' },
    { id: 'snare', name: 'Snare', x: 50, y: 50, size: 'medium' },
    { id: 'kick', name: 'Kick', x: 50, y: 75, size: 'large' }
  ];

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    router.push('/');
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #00d4ff',
            borderTop: '4px solid transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p>Loading drum simulator...</p>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Authentication Required</h2>
          <p>Please log in to access the drum simulator.</p>
          <Link href="/login" style={{
            background: '#00d4ff',
            color: '#000',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            display: 'inline-block',
            marginTop: '1rem'
          }}>
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Drum Simulator - NLC ECHO</title>
        <meta name="description" content="Interactive virtual drum kit for learning rhythm and beats" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Header Navigation */}
      <header style={{
        background: 'rgba(0, 0, 0, 0.9)',
        padding: '1rem 2rem',
        borderBottom: '2px solid #00d4ff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link href="/" style={{
          color: '#00d4ff',
          textDecoration: 'none',
          fontSize: '1.5rem',
          fontWeight: 'bold'
        }}>
          🎵 NLC ECHO
        </Link>

        <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <Link href="/music" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
          }}>
            Music
          </Link>
          <Link href="/library" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
          }}>
            Library
          </Link>
          <Link href="/learning" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
          }}>
            Learning
          </Link>
          <button onClick={handleLogout} style={{
            background: 'transparent',
            color: '#ff6b6b',
            border: '2px solid #ff6b6b',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            cursor: 'pointer'
          }}>
            Logout
          </button>
        </nav>
      </header>

      <main className={styles.main}>
        {/* Page Header */}
        <section className={styles.pageHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <Link href="/learning" style={{
              color: '#00d4ff',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              ← Back to Learning
            </Link>
          </div>
          <h1>🥁 Virtual Drum Simulator</h1>
          <p className={styles.subtitle}>
            Master rhythm and timing with our interactive drum kit. Learn beats, patterns,
            and develop your sense of groove with realistic drum sounds and visual feedback.
          </p>
        </section>

        {/* Drum Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controls}>
            <div className={styles.kitControls}>
              <label>Kit:</label>
              <select
                value={selectedKit}
                onChange={(e) => setSelectedKit(e.target.value)}
              >
                <option value="acoustic">Acoustic</option>
                <option value="electronic">Electronic</option>
              </select>
            </div>

            <div className={styles.patternControls}>
              <label>Pattern:</label>
              <select
                value={selectedPattern}
                onChange={(e) => setSelectedPattern(e.target.value)}
              >
                {Object.entries(patterns).map(([key, pattern]) => (
                  <option key={key} value={key}>{pattern.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.tempoControls}>
              <label>Tempo:</label>
              <button
                onClick={() => setTempo(Math.max(60, tempo - 10))}
                disabled={tempo <= 60}
              >
                −
              </button>
              <span className={styles.tempoDisplay}>{tempo} BPM</span>
              <button
                onClick={() => setTempo(Math.min(200, tempo + 10))}
                disabled={tempo >= 200}
              >
                +
              </button>
            </div>

            <button
              className={`${styles.playButton} ${isPlaying ? styles.playing : ''}`}
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? 'Stop' : 'Play Pattern'}
            </button>
          </div>
        </section>

        {/* Virtual Drum Kit */}
        <section className={styles.drumSection}>
          <div className={styles.drumKit}>
            <div className={styles.drumStage}>
              {drumLayout.map(drum => (
                <button
                  key={drum.id}
                  className={`${styles.drum} ${styles[drum.size]} ${activeDrums.has(drum.id) ? styles.active : ''}`}
                  style={{
                    left: `${drum.x}%`,
                    top: `${drum.y}%`
                  }}
                  onClick={() => playDrumSound(drum.id)}
                >
                  <div className={styles.drumSurface}>
                    <span className={styles.drumLabel}>{drum.name}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className={styles.sequencer}>
              <h3>Pattern Visualizer</h3>
              <div className={styles.patternGrid}>
                {patterns[selectedPattern].pattern.map((step, stepIndex) => (
                  <div
                    key={stepIndex}
                    className={`${styles.step} ${stepIndex === currentBeat && isPlaying ? styles.current : ''}`}
                  >
                    {Object.entries(step).map(([drum, active]) => (
                      active && (
                        <div
                          key={drum}
                          className={`${styles.stepDrum} ${styles[drum]}`}
                        />
                      )
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Learning Content */}
        <section className={styles.learningContent}>
          <div className={styles.contentGrid}>
            <div className={styles.theorySection}>
              <h2>🥁 Drum Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Getting Started</h3>
                <p>
                  Drums are the heartbeat of music, providing rhythm and groove. Our virtual drum kit
                  helps you develop timing, coordination, and musicality without needing a physical drum set.
                </p>
                <ul>
                  <li><strong>Kick (Bass Drum):</strong> Low-frequency foundation beat</li>
                  <li><strong>Snare:</strong> Sharp backbeat that defines rhythm</li>
                  <li><strong>Hi-Hat:</strong> Steady pulse and subdivision</li>
                  <li><strong>Toms:</strong> Fills and dynamic variation</li>
                  <li><strong>Cymbals:</strong> Accents and emphasis</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Essential Beats</h3>
                <p>Master these fundamental drum patterns:</p>
                <div className={styles.beatExamples}>
                  <div className={styles.beatExample}>
                    <h4>Basic Rock Beat</h4>
                    <p>Kick on 1 & 3, Snare on 2 & 4, Hi-hat on all eighth notes</p>
                  </div>
                  <div className={styles.beatExample}>
                    <h4>Jazz Swing</h4>
                    <p>Triplet-based feel with ride cymbal and syncopated bass</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Basic Coordination</h3>
                <p>Practice simple kick-snare patterns:</p>
                <div className={styles.coordinationExercise}>
                  <p>1. Kick + Snare: KICK-SNARE-KICK-SNARE</p>
                  <p>2. Add Hi-Hat: KICK-HAT-SNARE-HAT</p>
                  <p>3. Full Kit: All elements together</p>
                </div>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: Tempo Control</h3>
                <p>Practice maintaining steady tempo at different speeds:</p>
                <div className={styles.tempoExercise}>
                  <p>• Start slow (60-80 BPM) for accuracy</p>
                  <p>• Gradually increase speed as you improve</p>
                  <p>• Use metronome to check consistency</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Instructions */}
        <section className={styles.instructionsSection}>
          <h2>📚 How to Use</h2>
          <div className={styles.instructionsGrid}>
            <div className={styles.instructionCard}>
              <h3>🥁 Playing Drums</h3>
              <p>Click on any drum or cymbal to play it:</p>
              <ul>
                <li><strong>Kick:</strong> Deep bass sound, foundation of beat</li>
                <li><strong>Snare:</strong> Sharp crack, backbeat on 2 & 4</li>
                <li><strong>Hi-Hat:</strong> Steady pulse, keep time</li>
                <li><strong>Toms:</strong> Fills and transitions</li>
                <li><strong>Cymbals:</strong> Accents and emphasis</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎚️ Controls</h3>
              <ul>
                <li><strong>Kit selector:</strong> Choose acoustic or electronic sounds</li>
                <li><strong>Pattern selector:</strong> Try different rhythm patterns</li>
                <li><strong>Tempo control:</strong> Adjust playback speed (60-200 BPM)</li>
                <li><strong>Play Pattern:</strong> Hear the selected pattern</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>💡 Tips</h3>
              <ul>
                <li>Start with simple patterns and build complexity</li>
                <li>Focus on even timing before increasing speed</li>
                <li>Use the pattern visualizer to understand rhythm</li>
                <li>Practice with songs you know for context</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Progress Section */}
        <section className={styles.progressSection}>
          <h2>📊 Your Progress</h2>
          <div className={styles.progressGrid}>
            <div className={styles.progressCard}>
              <h3>🏆 Achievements</h3>
              <div className={styles.achievementList}>
                <div className={`${styles.achievement} ${styles.completed}`}>
                  <span className={styles.achievementIcon}>🥁</span>
                  <div>
                    <h4>First Beat</h4>
                    <p>Played your first drum beat</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Rhythm Master</h4>
                    <p>Maintain steady tempo for 2 minutes</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎶</span>
                  <div>
                    <h4>Beat Creator</h4>
                    <p>Create 5 original drum patterns</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Drums Played Today:</span>
                  <span className={styles.statValue}>156</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Best Tempo Streak:</span>
                  <span className={styles.statValue}>5 min</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Accuracy:</span>
                  <span className={styles.statValue}>94%</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default DrumSimulatorPage;