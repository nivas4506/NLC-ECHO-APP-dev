import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/MusicTheory.module.css'

const MusicTheoryPage = () => {
  const [activeSection, setActiveSection] = useState('basics');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const theoryContent = {
    basics: {
      title: "Music Theory Basics",
      content: [
        {
          title: "Note Duration",
          points: [
            "The length of time that a note is played is called its note duration, which is determined by the type of note.",
            "The whole note (𝅝) has the longest note duration in modern music.",
            "The half note (𝅗𝅥) has half the duration of a whole note.",
            "Two half notes occupy the same amount of time as one whole note.",
            "The quarter note (𝅘𝅥) is a fourth (or a quarter) of a whole note.",
            "Four quarter notes occupy the same amount of time as one whole note. Two quarter notes equal the duration of a half note.",
            "Notes smaller in duration than a quarter note have flags. Each flag halves the value of a note."
          ]
        },
        {
          title: "The Staff, Clefs, and Ledger Lines",
          points: [
            "Music is written on a staff consisting of five lines and four spaces.",
            "The treble clef (𝄞) circles around the G line, indicating that line is G above middle C.",
            "The bass clef (𝄢) points at the F line, indicating that line is F below middle C.",
            "Ledger lines extend the staff above and below to accommodate notes beyond the staff range.",
            "Notes are named by their letter (A through G) and modified by accidentals (sharps ♯, flats ♭, naturals ♮)."
          ]
        }
      ]
    },
    rhythm: {
      title: "Rhythm and Meter",
      content: [
        {
          title: "Measures and Time Signature",
          points: [
            "Vertical black bars called bar lines divide the staff into measures.",
            "Time signatures define the amount and type of notes that each measure contains.",
            "The first measure is in 4/4 time, and the second measure is in 3/4 time.",
            "The first measure (4/4) contains four quarter notes.",
            "The second measure (3/4) contains three quarter notes.",
            "Next, we will discuss non-quarter-note time signatures.",
            "6/8 time contains six eighth notes.",
            "3/2 time contains three half notes."
          ]
        },
        {
          title: "Rest Duration",
          points: [
            "Rests indicate periods of silence in music.",
            "Each note value has a corresponding rest with the same duration.",
            "Whole rest: hangs from the staff line",
            "Half rest: sits on the staff line",
            "Quarter rest: looks like a lightning bolt",
            "Eighth rest: has a flag and sits on the staff line",
            "Sixteenth rest: has two flags and sits on the staff line"
          ]
        }
      ]
    },
    scales: {
      title: "Scales and Keys",
      content: [
        {
          title: "Major Scales",
          points: [
            "A scale is a series of notes in ascending or descending order.",
            "Major scales follow the pattern: whole, whole, half, whole, whole, whole, half steps.",
            "The C major scale uses only natural notes: C, D, E, F, G, A, B, C.",
            "Each major scale has a unique pattern of whole and half steps."
          ]
        },
        {
          title: "Key Signatures",
          points: [
            "Key signatures indicate which notes are sharp or flat throughout a piece.",
            "They appear at the beginning of each staff after the clef.",
            "The key of C major has no sharps or flats.",
            "The key of G major has one sharp (F♯).",
            "The key of F major has one flat (B♭)."
          ]
        }
      ]
    },
    harmony: {
      title: "Harmony and Chords",
      content: [
        {
          title: "Basic Triads",
          points: [
            "A triad is a three-note chord built from a root note with the third and fifth above it.",
            "Major triads have a major third and perfect fifth from the root.",
            "Minor triads have a minor third and perfect fifth from the root.",
            "Diminished triads have a minor third and diminished fifth.",
            "Augmented triads have a major third and augmented fifth."
          ]
        },
        {
          title: "Chord Progressions",
          points: [
            "Chord progressions are sequences of chords that form the harmonic foundation of music.",
            "The I-IV-V progression is one of the most common in popular music.",
            "In the key of C major: I (C), IV (F), V (G) are the primary chords.",
            "The ii-V-I progression is fundamental to jazz harmony.",
            "Circle progressions (I-vi-ii-V) create smooth voice leading."
          ]
        }
      ]
    },
    intervals: {
      title: "Intervals and Melody",
      content: [
        {
          title: "Interval Basics",
          points: [
            "An interval is the distance between two pitches.",
            "Intervals are named by their number (2nd, 3rd, 4th, etc.) and quality (major, minor, perfect).",
            "Perfect intervals include the unison, fourth, fifth, and octave.",
            "Major intervals are one half-step larger than minor intervals.",
            "Compound intervals are larger than an octave."
          ]
        },
        {
          title: "Melodic Construction",
          points: [
            "Melodies are constructed from intervals and rhythm.",
            "Conjunct motion moves by step (small intervals).",
            "Disjunct motion moves by leap (larger intervals).",
            "The range of a melody is the distance from lowest to highest note.",
            "Melodic contour describes the shape and direction of a melody."
          ]
        }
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
          <p>Loading music theory...</p>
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
          <p>Please log in to access music theory lessons.</p>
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
        <title>Music Theory - NLC ECHO</title>
        <meta name="description" content="Comprehensive music theory lessons covering fundamentals, rhythm, harmony, and more" />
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
          <h1>🎼 Music Theory Fundamentals</h1>
          <p className={styles.subtitle}>
            Master the building blocks of music with our comprehensive theory lessons.
            From basic notation to advanced harmony, build a solid foundation for musical understanding.
          </p>
        </section>

        {/* Theory Navigation */}
        <section className={styles.theoryNavigation}>
          <div className={styles.navigation}>
            <button
              className={`${styles.navButton} ${activeSection === 'basics' ? styles.active : ''}`}
              onClick={() => setActiveSection('basics')}
            >
              🎵 The Basics
            </button>
            <button
              className={`${styles.navButton} ${activeSection === 'rhythm' ? styles.active : ''}`}
              onClick={() => setActiveSection('rhythm')}
            >
              🥁 Rhythm & Meter
            </button>
            <button
              className={`${styles.navButton} ${activeSection === 'scales' ? styles.active : ''}`}
              onClick={() => setActiveSection('scales')}
            >
              🎹 Scales & Keys
            </button>
            <button
              className={`${styles.navButton} ${activeSection === 'harmony' ? styles.active : ''}`}
              onClick={() => setActiveSection('harmony')}
            >
              🎼 Harmony & Chords
            </button>
            <button
              className={`${styles.navButton} ${activeSection === 'intervals' ? styles.active : ''}`}
              onClick={() => setActiveSection('intervals')}
            >
              🎶 Intervals & Melody
            </button>
          </div>
        </section>

        {/* Theory Content */}
        <section className={styles.theoryContent}>
          <div className={styles.content}>
            <div className={styles.section}>
              <h2>{theoryContent[activeSection].title}</h2>

              {theoryContent[activeSection].content.map((topic, index) => (
                <div key={index} className={styles.topic}>
                  <h3>{topic.title}</h3>
                  <ul className={styles.points}>
                    {topic.points.map((point, pointIndex) => (
                      <li key={pointIndex}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Learning Tools */}
        <section className={styles.interactiveSection}>
          <h2>🎯 Interactive Learning Tools</h2>
          <div className={styles.toolsGrid}>
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎹</div>
              <h3>Note Identification</h3>
              <p>Practice identifying notes on the staff</p>
              <button className={styles.toolButton}>
                Start Quiz
              </button>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎼</div>
              <h3>Interval Training</h3>
              <p>Learn to recognize musical intervals</p>
              <button className={styles.toolButton}>
                Practice
              </button>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎵</div>
              <h3>Chord Construction</h3>
              <p>Build chords from scale degrees</p>
              <button className={styles.toolButton}>
                Explore
              </button>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🥁</div>
              <h3>Rhythm Dictation</h3>
              <p>Practice rhythm reading and clapping</p>
              <button className={styles.toolButton}>
                Try Exercise
              </button>
            </div>
          </div>
        </section>

        {/* Visual Aids */}
        <section className={styles.visualAids}>
          <h2>📊 Visual Learning Aids</h2>
          <div className={styles.aidsGrid}>
            <div className={styles.aidCard}>
              <h3>🎼 Staff Notation</h3>
              <div className={styles.staffExample}>
                <div className={styles.staff}>
                  <div className={styles.lines}></div>
                  <div className={styles.lines}></div>
                  <div className={styles.lines}></div>
                  <div className={styles.lines}></div>
                  <div className={styles.lines}></div>
                </div>
                <p>Treble clef staff with 5 lines and 4 spaces</p>
              </div>
            </div>

            <div className={styles.aidCard}>
              <h3>🎹 Piano Keyboard</h3>
              <div className={styles.keyboardExample}>
                <div className={styles.pianoKeys}>
                  {['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((note, index) => (
                    <div key={note} className={`${styles.key} ${note.includes('#') ? styles.black : styles.white}`}>
                      {note}
                    </div>
                  ))}
                </div>
                <p>Complete octave showing natural and accidental notes</p>
              </div>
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
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Note Reader</h4>
                    <p>Master basic note identification</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎼</span>
                  <div>
                    <h4>Theory Scholar</h4>
                    <p>Complete all theory sections</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎓</span>
                  <div>
                    <h4>Music Theorist</h4>
                    <p>Score 90%+ on all quizzes</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Lessons Completed:</span>
                  <span className={styles.statValue}>3/5</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Quiz Score Average:</span>
                  <span className={styles.statValue}>87%</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Study Streak:</span>
                  <span className={styles.statValue}>7 days</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tips and Motivation */}
        <section className={styles.tipsSection}>
          <h2>💡 Study Tips</h2>
          <div className={styles.tipsGrid}>
            <div className={styles.tipCard}>
              <h3>🎯 Daily Practice</h3>
              <p>Spend 15-20 minutes daily reviewing concepts. Consistency beats intensity!</p>
            </div>
            <div className={styles.tipCard}>
              <h3>🎹 Apply to Instrument</h3>
              <p>Connect theory to your instrument practice. Theory comes alive when you use it!</p>
            </div>
            <div className={styles.tipCard}>
              <h3>🎵 Listen Actively</h3>
              <p>Listen to music and try to identify the theory concepts you're learning.</p>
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

export default MusicTheoryPage;