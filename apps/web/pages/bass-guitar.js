import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/BassGuitar.module.css'

const BassGuitarPage = () => {
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [selectedScale, setSelectedScale] = useState('pentatonic');
  const [rootNote, setRootNote] = useState('A');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Bass guitar tuning (4 strings)
  const tuning = ['G', 'D', 'A', 'E'];

  // Scale patterns for bass
  const scales = {
    pentatonic: {
      name: 'Minor Pentatonic',
      pattern: [0, 3, 5, 7, 10]
    },
    blues: {
      name: 'Blues Scale',
      pattern: [0, 3, 5, 6, 7, 10]
    },
    major: {
      name: 'Major Scale',
      pattern: [0, 2, 4, 5, 7, 9, 11]
    },
    naturalMinor: {
      name: 'Natural Minor',
      pattern: [0, 2, 3, 5, 7, 8, 10]
    }
  };

  // Note names in chromatic scale
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  // Note frequencies for sound generation
  const noteFrequencies = {
    'C': 130.81, 'C#': 138.59, 'D': 146.83, 'D#': 155.56,
    'E': 164.81, 'F': 174.61, 'F#': 185.00, 'G': 196.00,
    'G#': 207.65, 'A': 220.00, 'A#': 233.08, 'B': 246.94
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
    const startIndex = noteNames.indexOf(stringNote);
    return noteNames[(startIndex + fret) % 12];
  };

  const playNote = useCallback((stringIndex, fret) => {
    const stringNote = tuning[stringIndex];
    const note = getNoteFromStringFret(stringNote, fret);
    const baseFreq = noteFrequencies[note];
    const frequency = baseFreq * Math.pow(2, Math.floor(fret / 12));

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = 'sawtooth'; // Bass-like sound

    gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);

    setActiveNotes(prev => new Set([...prev, `${stringIndex}-${fret}`]));
    setTimeout(() => {
      setActiveNotes(prev => {
        const newSet = new Set(prev);
        newSet.delete(`${stringIndex}-${fret}`);
        return newSet;
      });
    }, 300);
  }, [noteFrequencies]);

  const playScale = useCallback(() => {
    const scale = scales[selectedScale];
    if (!scale) return;

    let noteIndex = 0;
    const playNextNote = () => {
      if (noteIndex >= scale.pattern.length) return;

      const fret = scale.pattern[noteIndex];
      // Play on the A string (index 2) for simplicity
      playNote(2, fret);
      noteIndex++;

      if (noteIndex < scale.pattern.length) {
        setTimeout(playNextNote, 400);
      }
    };

    playNextNote();
  }, [selectedScale, playNote]);

  const renderFretboard = () => {
    const frets = Array.from({ length: 13 }, (_, i) => i);
    const scale = scales[selectedScale];

    return (
      <div className={styles.fretboard}>
        {/* Strings */}
        {tuning.map((stringNote, stringIndex) => (
          <div key={`string-${stringIndex}`} className={styles.string}>
            {frets.map(fret => {
              const note = getNoteFromStringFret(stringNote, fret);
              const isScaleNote = scale && scale.pattern.includes(fret);

              return (
                <div
                  key={`fret-${stringIndex}-${fret}`}
                  className={`${styles.fret} ${activeNotes.has(`${stringIndex}-${fret}`) ? styles.active : ''} ${isScaleNote ? styles.scaleNote : ''}`}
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
                  {isScaleNote && fret > 0 && (
                    <div className={styles.scaleDot}>
                      <span>{note}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {/* Scale visualization overlay */}
        {scale && (
          <div className={styles.scaleOverlay}>
            {scale.pattern.map((fret, patternIndex) => (
              <div
                key={`scale-${patternIndex}`}
                className={styles.scalePosition}
                style={{
                  '--string': 2, // Show on A string
                  '--fret': fret
                }}
              >
                <div className={styles.scaleNoteHighlight} />
              </div>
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
          <p>Loading bass guitar simulator...</p>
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
          <p>Please log in to access the bass guitar simulator.</p>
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
        <title>Bass Guitar Simulator - NLC ECHO</title>
        <meta name="description" content="Interactive virtual bass guitar for learning scales, grooves, and bass techniques" />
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
          <h1>🎸 Virtual Bass Guitar</h1>
          <p className={styles.subtitle}>
            Master the fundamentals of bass guitar playing. Learn scales, grooves, and
            develop solid rhythm while understanding the bass's crucial role in music.
          </p>
        </section>

        {/* Bass Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controls}>
            <div className={styles.scaleControls}>
              <label>Scale:</label>
              <select
                value={selectedScale}
                onChange={(e) => setSelectedScale(e.target.value)}
              >
                {Object.entries(scales).map(([key, scale]) => (
                  <option key={key} value={key}>{scale.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.rootNoteControls}>
              <label>Root Note:</label>
              <select
                value={rootNote}
                onChange={(e) => setRootNote(e.target.value)}
              >
                {noteNames.map(note => (
                  <option key={note} value={note}>{note}</option>
                ))}
              </select>
            </div>

            <button onClick={playScale} className={styles.playScaleButton}>
              Play Scale
            </button>
          </div>
        </section>

        {/* Virtual Bass Guitar */}
        <section className={styles.bassSection}>
          <div className={styles.bassContainer}>
            <div className={styles.neck}>
              {renderFretboard()}
            </div>

            <div className={styles.headstock}>
              <div className={styles.tuningPegs}>
                {tuning.map((note, index) => (
                  <div key={`peg-${index}`} className={styles.tuningPeg}>
                    {note}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Scale Information */}
        <section className={styles.scaleInfoSection}>
          <div className={styles.scaleInfo}>
            <h3>{scales[selectedScale]?.name} Scale</h3>
            <div className={styles.scaleNotes}>
              {scales[selectedScale]?.pattern.map((fret, index) => {
                const stringNote = tuning[2]; // A string
                const note = getNoteFromStringFret(stringNote, fret);
                return (
                  <span key={index} className={styles.scaleNote}>
                    {note}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        {/* Learning Content */}
        <section className={styles.learningContent}>
          <div className={styles.contentGrid}>
            <div className={styles.theorySection}>
              <h2>🎸 Bass Guitar Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Getting Started</h3>
                <p>
                  The bass guitar provides the foundation of rhythm and harmony in most modern music.
                  Our virtual bass helps you learn scales, grooves, and techniques essential for
                  becoming a solid bass player.
                </p>
                <ul>
                  <li><strong>4 Strings:</strong> G, D, A, E (thickest to thinnest)</li>
                  <li><strong>Role:</strong> Provide rhythm and harmonic foundation</li>
                  <li><strong>Technique:</strong> Focus on groove, timing, and consistency</li>
                  <li><strong>Scales:</strong> Essential for improvisation and melody</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Bass Techniques</h3>
                <p>Master these essential bass techniques:</p>
                <div className={styles.techniqueExamples}>
                  <div className={styles.techniqueExample}>
                    <h4>Finger Style</h4>
                    <p>Using fingers for warm, articulate sound</p>
                  </div>
                  <div className={styles.techniqueExample}>
                    <h4>Slap Bass</h4>
                    <p>Percussive technique for funk and modern styles</p>
                  </div>
                  <div className={styles.techniqueExample}>
                    <h4>Muting</h4>
                    <p>Controlling unwanted string noise</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Scale Practice</h3>
                <p>Build finger strength and familiarity:</p>
                <ol>
                  <li>Play each scale note slowly and evenly</li>
                  <li>Focus on consistent tone and timing</li>
                  <li>Practice with different root notes</li>
                  <li>Try playing scales in different positions</li>
                </ol>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: Groove Development</h3>
                <p>Develop solid rhythm and timing:</p>
                <div className={styles.grooveTips}>
                  <p>• <strong>Root Notes:</strong> Play the root of each chord</p>
                  <p>• <strong>Simple Patterns:</strong> Quarter notes, eighth notes</p>
                  <p>• <strong>Consistency:</strong> Lock in with the drums</p>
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
              <h3>🎸 Playing Bass</h3>
              <p>Click on any fret to play that note:</p>
              <ul>
                <li><strong>Open Strings:</strong> Click at fret 0 for open notes</li>
                <li><strong>Fretted Notes:</strong> Click numbered frets</li>
                <li><strong>Scale Notes:</strong> Highlighted in blue for easy identification</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎚️ Controls</h3>
              <ul>
                <li><strong>Scale Selector:</strong> Choose different scale patterns</li>
                <li><strong>Root Note:</strong> Set the starting note of the scale</li>
                <li><strong>Play Scale:</strong> Hear the complete scale pattern</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>💡 Tips</h3>
              <ul>
                <li>Focus on groove and timing over speed</li>
                <li>Practice with a metronome for solid rhythm</li>
                <li>Learn songs you love to stay motivated</li>
                <li>Develop good muting technique to control string noise</li>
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
                    <h4>First Groove</h4>
                    <p>Played your first bass line</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Scale Master</h4>
                    <p>Master all scale patterns</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎶</span>
                  <div>
                    <h4>Bass Player</h4>
                    <p>Play 5 complete songs</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Scales Learned:</span>
                  <span className={styles.statValue}>3</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Practice Streak:</span>
                  <span className={styles.statValue}>4 days</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Accuracy:</span>
                  <span className={styles.statValue}>91%</span>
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

export default BassGuitarPage;