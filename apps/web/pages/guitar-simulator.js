import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/GuitarSimulator.module.css'

const GuitarSimulatorPage = () => {
  const [selectedChord, setSelectedChord] = useState('C');
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [tuning, setTuning] = useState('standard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Guitar tuning configurations
  const tunings = {
    standard: ['E', 'A', 'D', 'G', 'B', 'E'],
    dropD: ['D', 'A', 'D', 'G', 'B', 'E'],
    openG: ['D', 'B', 'G', 'D', 'G', 'D']
  };

  // Chord fingerings (fret positions for each string)
  const chordLibrary = {
    'C': [[0, 3, 2, 0, 1, 0], 'C Major'],
    'G': [[3, 2, 0, 0, 3, 3], 'G Major'],
    'Am': [[0, 0, 2, 2, 1, 0], 'A Minor'],
    'F': [[1, 3, 3, 2, 1, 1], 'F Major'],
    'D': [[0, 0, 0, 2, 3, 2], 'D Major'],
    'Em': [[0, 2, 2, 0, 0, 0], 'E Minor'],
    'A': [[0, 0, 2, 2, 2, 0], 'A Major'],
    'Dm': [[0, 0, 0, 2, 3, 1], 'D Minor'],
    'E': [[0, 2, 2, 1, 0, 0], 'E Major'],
    'Bm': [[0, 2, 4, 4, 3, 2], 'B Minor']
  };

  // Note frequencies for guitar strings (approximate)
  const stringFrequencies = {
    'E': 82.41, 'F': 87.31, 'F#': 92.50, 'G': 98.00, 'G#': 103.83,
    'A': 110.00, 'A#': 116.54, 'B': 123.47, 'C': 130.81, 'C#': 138.59,
    'D': 146.83, 'D#': 155.56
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

  const getNoteFromStringFret = (stringNote, fret) => {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const startIndex = notes.indexOf(stringNote);
    return notes[(startIndex + fret) % 12];
  };

  const playNote = useCallback((stringIndex, fret) => {
    const stringNote = tunings[tuning][stringIndex];
    const note = getNoteFromStringFret(stringNote, fret);
    const frequency = stringFrequencies[note] * Math.pow(2, Math.floor(fret / 12));

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = 'sawtooth'; // More guitar-like sound

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.8);

    setActiveNotes(prev => new Set([...prev, `${stringIndex}-${fret}`]));
    setTimeout(() => {
      setActiveNotes(prev => {
        const newSet = new Set(prev);
        newSet.delete(`${stringIndex}-${fret}`);
        return newSet;
      });
    }, 300);
  }, [tuning, stringFrequencies]);

  const playChord = useCallback(() => {
    if (!chordLibrary[selectedChord]) return;

    const fingering = chordLibrary[selectedChord][0];
    fingering.forEach((fret, stringIndex) => {
      if (fret > 0) { // Don't play open strings for now
        setTimeout(() => playNote(stringIndex, fret), stringIndex * 50);
      }
    });
  }, [selectedChord, playNote]);

  const renderFretboard = () => {
    const strings = tunings[tuning];
    const frets = Array.from({ length: 13 }, (_, i) => i);

    return (
      <div className={styles.fretboard}>
        {/* Strings */}
        {strings.map((stringNote, stringIndex) => (
          <div key={`string-${stringIndex}`} className={styles.string}>
            {frets.map(fret => (
              <div
                key={`fret-${stringIndex}-${fret}`}
                className={`${styles.fret} ${activeNotes.has(`${stringIndex}-${fret}`) ? styles.active : ''}`}
                onClick={() => playNote(stringIndex, fret)}
              >
                {fret === 0 && (
                  <div className={styles.openString}>
                    <div className={styles.stringNote}>{stringNote}</div>
                  </div>
                )}
                {fret > 0 && fret % 12 === 0 && (
                  <div className={styles.fretMarker}>{fret}</div>
                )}
              </div>
            ))}
          </div>
        ))}

        {/* Chord diagram overlay */}
        {chordLibrary[selectedChord] && (
          <div className={styles.chordDiagram}>
            {chordLibrary[selectedChord][0].map((fret, stringIndex) => (
              fret > 0 && (
                <div
                  key={`chord-${stringIndex}-${fret}`}
                  className={styles.chordDot}
                  style={{
                    '--string': stringIndex,
                    '--fret': fret
                  }}
                >
                  <span>{fret}</span>
                </div>
              )
            ))}
          </div>
        )}
      </div>
    );
  };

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
          <p>Loading guitar simulator...</p>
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
          <p>Please log in to access the guitar simulator.</p>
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
        <title>Guitar Simulator - NLC ECHO</title>
        <meta name="description" content="Interactive virtual guitar simulator for learning chords and techniques" />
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
          <h1>🎸 Virtual Guitar Simulator</h1>
          <p className={styles.subtitle}>
            Master guitar chords, scales, and techniques with our interactive fretboard.
            Learn finger positions, chord progressions, and strumming patterns.
          </p>
        </section>

        {/* Guitar Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controls}>
            <div className={styles.tuningControls}>
              <label>Tuning:</label>
              <select
                value={tuning}
                onChange={(e) => setTuning(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="dropD">Drop D</option>
                <option value="openG">Open G</option>
              </select>
            </div>

            <div className={styles.chordControls}>
              <label>Chord:</label>
              <select
                value={selectedChord}
                onChange={(e) => setSelectedChord(e.target.value)}
              >
                {Object.keys(chordLibrary).map(chord => (
                  <option key={chord} value={chord}>{chord} - {chordLibrary[chord][1]}</option>
                ))}
              </select>
              <button onClick={playChord} className={styles.playChordButton}>
                Play Chord
              </button>
            </div>
          </div>
        </section>

        {/* Virtual Guitar */}
        <section className={styles.guitarSection}>
          <div className={styles.guitarContainer}>
            <div className={styles.neck}>
              {renderFretboard()}
            </div>

            <div className={styles.headstock}>
              <div className={styles.tuningPegs}>
                {tunings[tuning].map((note, index) => (
                  <div key={`peg-${index}`} className={styles.tuningPeg}>
                    {note}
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
              <h2>🎸 Guitar Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Getting Started</h3>
                <p>
                  The guitar is one of the most popular instruments worldwide. Our virtual guitar
                  helps you learn chords, scales, and techniques without needing a physical instrument.
                </p>
                <ul>
                  <li><strong>Frets:</strong> Metal bars that divide the neck into sections</li>
                  <li><strong>Strings:</strong> Six strings tuned to different notes</li>
                  <li><strong>Finger positions:</strong> Numbers show which fret to press</li>
                  <li><strong>Open strings:</strong> Playing without pressing any frets</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Essential Chords</h3>
                <p>Master these fundamental chords to play thousands of songs:</p>
                <div className={styles.chordExamples}>
                  <div className={styles.chordExample}>
                    <h4>Open Chords</h4>
                    <p>C, G, Am, F, D, Em - Foundation for most popular music</p>
                  </div>
                  <div className={styles.chordExample}>
                    <h4>Barre Chords</h4>
                    <p>Movable chord shapes using your index finger as a "bar"</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Basic Chords</h3>
                <p>Practice transitioning between these essential chords:</p>
                <div className={styles.chordPractice}>
                  {['C', 'G', 'Am', 'F'].map(chord => (
                    <button
                      key={chord}
                      className={styles.practiceButton}
                      onClick={() => {
                        setSelectedChord(chord);
                        setTimeout(playChord, 100);
                      }}
                    >
                      {chord}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: Chord Progressions</h3>
                <p>Practice common chord progressions used in popular music:</p>
                <div className={styles.progressionList}>
                  <div className={styles.progression}>
                    <span className={styles.progressionName}>I-V-vi-IV</span>
                    <span className={styles.progressionChords}>C-G-Am-F</span>
                  </div>
                  <div className={styles.progression}>
                    <span className={styles.progressionName}>ii-V-I</span>
                    <span className={styles.progressionChords}>Dm-G-C</span>
                  </div>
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
              <h3>🎸 Playing Notes</h3>
              <p>Click on any fret to play that note:</p>
              <ul>
                <li>Click open strings (no fret number) to play open notes</li>
                <li>Click numbered frets to play specific notes</li>
                <li>Watch the chord diagram overlay for finger positions</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎚️ Controls</h3>
              <ul>
                <li><strong>Tuning selector:</strong> Try different guitar tunings</li>
                <li><strong>Chord selector:</strong> Choose from common chord library</li>
                <li><strong>Play Chord:</strong> Hear the complete chord</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>💡 Tips</h3>
              <ul>
                <li>Start with simple open chords before attempting barre chords</li>
                <li>Practice chord transitions slowly at first</li>
                <li>Use a metronome to maintain consistent rhythm</li>
                <li>Record yourself playing to track improvement</li>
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
                  <span className={styles.achievementIcon}>🎸</span>
                  <div>
                    <h4>First Chord</h4>
                    <p>Played your first guitar chord</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎶</span>
                  <div>
                    <h4>Chord Master</h4>
                    <p>Master 10 different chords</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Song Player</h4>
                    <p>Play 3 complete songs</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Chords Learned:</span>
                  <span className={styles.statValue}>8</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Practice Streak:</span>
                  <span className={styles.statValue}>5 days</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Accuracy:</span>
                  <span className={styles.statValue}>87%</span>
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

export default GuitarSimulatorPage;