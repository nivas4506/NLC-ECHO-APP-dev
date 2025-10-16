import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/PianoSimulator.module.css'

const PianoSimulatorPage = () => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [sustain, setSustain] = useState(false);
  const [octave, setOctave] = useState(4);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Piano key configuration
  const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackKeys = ['C#', 'D#', null, 'F#', 'G#', 'A#', null];

  // Note frequencies for sound generation
  const noteFrequencies = {
    'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
    'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
    'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
  };

  // Audio context for sound generation
  let audioContext = null;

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

  const getNoteFrequency = useCallback((note, octave) => {
    const baseFreq = noteFrequencies[note];
    return baseFreq * Math.pow(2, octave - 4);
  }, [noteFrequencies]);

  const playNote = useCallback((note) => {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    const frequency = getNoteFrequency(note, octave);
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    setActiveKeys(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 200);
  }, [octave, getNoteFrequency]);

  const handleKeyDown = useCallback((event) => {
    const key = event.key.toUpperCase();
    const keyMap = {
      'A': 'C', 'W': 'C#', 'S': 'D', 'E': 'D#', 'D': 'E', 'F': 'F',
      'T': 'F#', 'G': 'G', 'Y': 'G#', 'H': 'A', 'U': 'A#', 'J': 'B'
    };

    if (keyMap[key] && !activeKeys.has(keyMap[key])) {
      playNote(keyMap[key]);
    }
  }, [activeKeys, playNote]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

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
          <p>Loading piano simulator...</p>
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
          <p>Please log in to access the piano simulator.</p>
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
        <title>Piano Simulator - NLC ECHO</title>
        <meta name="description" content="Interactive virtual piano simulator for learning and practice" />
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
          <h1>🎹 Virtual Piano Simulator</h1>
          <p className={styles.subtitle}>
            Master the piano with our interactive virtual keyboard. Practice scales, chords, and melodies
            with realistic sound generation and visual feedback.
          </p>
        </section>

        {/* Piano Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controls}>
            <div className={styles.octaveControls}>
              <label>Octave:</label>
              <button
                onClick={() => setOctave(Math.max(1, octave - 1))}
                disabled={octave <= 1}
              >
                −
              </button>
              <span className={styles.octaveDisplay}>{octave}</span>
              <button
                onClick={() => setOctave(Math.min(7, octave + 1))}
                disabled={octave >= 7}
              >
                +
              </button>
            </div>

            <div className={styles.sustainControl}>
              <label>
                <input
                  type="checkbox"
                  checked={sustain}
                  onChange={(e) => setSustain(e.target.checked)}
                />
                Sustain
              </label>
            </div>
          </div>
        </section>

        {/* Virtual Piano */}
        <section className={styles.pianoSection}>
          <div className={styles.piano}>
            <div className={styles.whiteKeys}>
              {whiteKeys.map((note, index) => (
                <button
                  key={`white-${note}-${octave}`}
                  className={`${styles.whiteKey} ${activeKeys.has(note) ? styles.active : ''}`}
                  onClick={() => playNote(note)}
                >
                  <span className={styles.keyLabel}>{note}{octave}</span>
                </button>
              ))}
            </div>

            <div className={styles.blackKeys}>
              {blackKeys.map((note, index) => (
                note ? (
                  <button
                    key={`black-${note}-${octave}`}
                    className={`${styles.blackKey} ${activeKeys.has(note) ? styles.active : ''}`}
                    onClick={() => playNote(note)}
                  >
                    <span className={styles.keyLabel}>{note}{octave}</span>
                  </button>
                ) : <div key={`spacer-${index}`} className={styles.spacer} />
              ))}
            </div>
          </div>
        </section>

        {/* Learning Content */}
        <section className={styles.learningContent}>
          <div className={styles.contentGrid}>
            <div className={styles.theorySection}>
              <h2>🎼 Piano Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Getting Started</h3>
                <p>
                  The piano is a versatile instrument that serves as the foundation for understanding
                  music theory. Our virtual piano allows you to practice without needing a physical instrument.
                </p>
                <ul>
                  <li><strong>White keys:</strong> Natural notes (C, D, E, F, G, A, B)</li>
                  <li><strong>Black keys:</strong> Sharp and flat notes (C#, D#, F#, G#, A#)</li>
                  <li><strong>Octaves:</strong> Complete sets of 12 notes (7 white + 5 black)</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Basic Scales</h3>
                <p>Practice these fundamental scales to build finger strength and muscle memory:</p>
                <div className={styles.scaleExamples}>
                  <div className={styles.scaleExample}>
                    <h4>C Major Scale</h4>
                    <p>Pattern: C-D-E-F-G-A-B-C</p>
                    <p>Key signature: No sharps or flats</p>
                  </div>
                  <div className={styles.scaleExample}>
                    <h4>G Major Scale</h4>
                    <p>Pattern: G-A-B-C-D-E-F#-G</p>
                    <p>Key signature: One sharp (F#)</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Single Notes</h3>
                <p>Play each note in the C Major scale slowly, focusing on even tone and timing.</p>
                <div className={styles.exerciseNotes}>
                  {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map(note => (
                    <button
                      key={note}
                      className={styles.practiceButton}
                      onClick={() => playNote(note)}
                    >
                      {note}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: Simple Melody</h3>
                <p>Try playing "Twinkle Twinkle Little Star":</p>
                <div className={styles.melodyNotes}>
                  {['C', 'C', 'G', 'G', 'A', 'A', 'G'].map((note, index) => (
                    <button
                      key={`${note}-${index}`}
                      className={styles.melodyButton}
                      onClick={() => playNote(note)}
                    >
                      {note}
                    </button>
                  ))}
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
              <h3>🎹 Playing Notes</h3>
              <p>Click any key with your mouse or use your computer keyboard:</p>
              <div className={styles.keyboardMap}>
                <div className={styles.keyboardRow}>
                  <kbd>A</kbd><kbd>W</kbd><kbd>S</kbd><kbd>E</kbd><kbd>D</kbd><kbd>F</kbd><kbd>T</kbd>
                </div>
                <div className={styles.keyboardRow}>
                  <span>C</span><span>C#</span><span>D</span><span>D#</span><span>E</span><span>F</span><span>F#</span>
                </div>
              </div>
              <div className={styles.keyboardMap}>
                <div className={styles.keyboardRow}>
                  <kbd>G</kbd><kbd>Y</kbd><kbd>H</kbd><kbd>U</kbd><kbd>J</kbd>
                </div>
                <div className={styles.keyboardRow}>
                  <span>G</span><span>G#</span><span>A</span><span>A#</span><span>B</span>
                </div>
              </div>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎚️ Controls</h3>
              <ul>
                <li><strong>Octave buttons:</strong> Change the pitch range (±)</li>
                <li><strong>Sustain:</strong> Enable to make notes ring longer</li>
                <li><strong>Visual feedback:</strong> Active keys are highlighted</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>💡 Tips</h3>
              <ul>
                <li>Start slowly and focus on accuracy before speed</li>
                <li>Use proper hand position for comfortable playing</li>
                <li>Practice scales daily to build muscle memory</li>
                <li>Record yourself to track improvement</li>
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
                  <span className={styles.achievementIcon}>🎹</span>
                  <div>
                    <h4>First Notes</h4>
                    <p>Played your first piano notes</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎼</span>
                  <div>
                    <h4>Scale Master</h4>
                    <p>Complete C Major scale 10 times</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎪</span>
                  <div>
                    <h4>Melody Player</h4>
                    <p>Play 5 different melodies perfectly</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Notes Played Today:</span>
                  <span className={styles.statValue}>47</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Practice Streak:</span>
                  <span className={styles.statValue}>3 days</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Accuracy:</span>
                  <span className={styles.statValue}>92%</span>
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

export default PianoSimulatorPage;