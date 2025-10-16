import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Synthesizer.module.css'

const SynthesizerPage = () => {
  const [oscillators, setOscillators] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waveform, setWaveform] = useState('sine');
  const [filterFreq, setFilterFreq] = useState(1000);
  const [resonance, setResonance] = useState(1);
  const [attack, setAttack] = useState(0.1);
  const [decay, setDecay] = useState(0.3);
  const [sustain, setSustain] = useState(0.5);
  const [release, setRelease] = useState(0.5);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const notes = [
    { key: 'a', note: 'C4', freq: 261.63 },
    { key: 'w', note: 'C#4', freq: 277.18 },
    { key: 's', note: 'D4', freq: 293.66 },
    { key: 'e', note: 'D#4', freq: 311.13 },
    { key: 'd', note: 'E4', freq: 329.63 },
    { key: 'f', note: 'F4', freq: 349.23 },
    { key: 't', note: 'F#4', freq: 369.99 },
    { key: 'g', note: 'G4', freq: 392.00 },
    { key: 'y', note: 'G#4', freq: 415.30 },
    { key: 'h', note: 'A4', freq: 440.00 },
    { key: 'u', note: 'A#4', freq: 466.16 },
    { key: 'j', note: 'B4', freq: 493.88 },
    { key: 'k', note: 'C5', freq: 523.25 }
  ];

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

  const playNote = useCallback((frequency) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Create filter
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, audioContext.currentTime);
    filter.Q.setValueAtTime(resonance, audioContext.currentTime);

    // Create oscillator
    const oscillator = audioContext.createOscillator();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

    // Create envelope
    const envelope = audioContext.createGain();
    const now = audioContext.currentTime;

    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(1, now + attack);
    envelope.gain.linearRampToValueAtTime(sustain, now + attack + decay);
    envelope.gain.setValueAtTime(sustain, now + attack + decay + sustain);
    envelope.gain.linearRampToValueAtTime(0, now + attack + decay + sustain + release);

    // Connect nodes
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + attack + decay + sustain + release);

    setOscillators(prev => [...prev, { oscillator, envelope, frequency }]);
  }, [waveform, filterFreq, resonance, attack, decay, sustain, release]);

  const handleKeyDown = useCallback((event) => {
    const key = event.key.toLowerCase();
    const note = notes.find(n => n.key === key);

    if (note && !event.repeat) {
      playNote(note.freq);
    }
  }, [notes, playNote]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const playSequence = useCallback(() => {
    if (!isPlaying) return;

    const sequence = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
    let noteIndex = 0;

    const playNext = () => {
      if (!isPlaying) return;

      playNote(sequence[noteIndex]);
      noteIndex = (noteIndex + 1) % sequence.length;

      setTimeout(playNext, 300);
    };

    playNext();
  }, [isPlaying, playNote]);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(playSequence, 2400);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playSequence]);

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
          <p>Loading synthesizer...</p>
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
          <p>Please log in to access the synthesizer.</p>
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
        <title>Synthesizer - NLC ECHO</title>
        <meta name="description" content="Professional synthesizer for learning sound design and electronic music production" />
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
          <h1>🎛️ Virtual Synthesizer</h1>
          <p className={styles.subtitle}>
            Explore the world of sound design and synthesis. Create unique sounds using
            oscillators, filters, and envelopes. Perfect for electronic music production and sound design.
          </p>
        </section>

        {/* Synthesizer Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controls}>
            <div className={styles.waveformControls}>
              <label>Waveform:</label>
              <select value={waveform} onChange={(e) => setWaveform(e.target.value)}>
                <option value="sine">Sine</option>
                <option value="sawtooth">Sawtooth</option>
                <option value="square">Square</option>
                <option value="triangle">Triangle</option>
              </select>
            </div>

            <div className={styles.filterControls}>
              <label>Filter: {filterFreq}Hz</label>
              <input
                type="range"
                min="100"
                max="5000"
                value={filterFreq}
                onChange={(e) => setFilterFreq(parseInt(e.target.value))}
              />
            </div>

            <div className={styles.envelopeControls}>
              <div className={styles.envelopeControl}>
                <label>A: {attack}s</label>
                <input
                  type="range"
                  min="0.01"
                  max="1"
                  step="0.01"
                  value={attack}
                  onChange={(e) => setAttack(parseFloat(e.target.value))}
                />
              </div>
              <div className={styles.envelopeControl}>
                <label>D: {decay}s</label>
                <input
                  type="range"
                  min="0.01"
                  max="1"
                  step="0.01"
                  value={decay}
                  onChange={(e) => setDecay(parseFloat(e.target.value))}
                />
              </div>
              <div className={styles.envelopeControl}>
                <label>S: {Math.round(sustain * 100)}%</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={sustain}
                  onChange={(e) => setSustain(parseFloat(e.target.value))}
                />
              </div>
              <div className={styles.envelopeControl}>
                <label>R: {release}s</label>
                <input
                  type="range"
                  min="0.01"
                  max="2"
                  step="0.01"
                  value={release}
                  onChange={(e) => setRelease(parseFloat(e.target.value))}
                />
              </div>
            </div>

            <button
              className={`${styles.playButton} ${isPlaying ? styles.playing : ''}`}
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? 'Stop Sequence' : 'Play Sequence'}
            </button>
          </div>
        </section>

        {/* Virtual Keyboard */}
        <section className={styles.keyboardSection}>
          <div className={styles.keyboard}>
            {notes.map(({ key, note, freq }) => (
              <button
                key={key}
                className={styles.key}
                onClick={() => playNote(freq)}
              >
                <div className={styles.keyLabel}>{key.toUpperCase()}</div>
                <div className={styles.noteLabel}>{note}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Waveform Visualizer */}
        <section className={styles.visualizerSection}>
          <div className={styles.visualizer}>
            <h3>Waveform Visualizer</h3>
            <div className={styles.waveformDisplay}>
              <div className={`${styles.wave} ${styles[waveform]}`} style={{ animationDuration: `${60/120}s` }}>
                {waveform === 'sine' && 'Sine Wave - Pure and smooth'}
                {waveform === 'sawtooth' && 'Sawtooth Wave - Bright and buzzy'}
                {waveform === 'square' && 'Square Wave - Hollow and rich'}
                {waveform === 'triangle' && 'Triangle Wave - Mellow and round'}
              </div>
            </div>
          </div>
        </section>

        {/* Learning Content */}
        <section className={styles.learningContent}>
          <div className={styles.contentGrid}>
            <div className={styles.theorySection}>
              <h2>🎛️ Synthesis Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Understanding Synthesis</h3>
                <p>
                  Sound synthesis is the art of creating sounds electronically. Our synthesizer
                  demonstrates the core principles of subtractive synthesis using oscillators,
                  filters, and modulation.
                </p>
                <ul>
                  <li><strong>Oscillators:</strong> Generate basic waveforms (sine, saw, square, triangle)</li>
                  <li><strong>Filters:</strong> Shape the frequency content of the sound</li>
                  <li><strong>Envelopes:</strong> Control how sound changes over time (ADSR)</li>
                  <li><strong>LFOs:</strong> Low-frequency oscillators for modulation</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Waveform Characteristics</h3>
                <p>Each waveform has unique sonic characteristics:</p>
                <div className={styles.waveformExamples}>
                  <div className={styles.waveformExample}>
                    <h4>Sine Wave</h4>
                    <p>Pure tone, no harmonics - foundation of all sound</p>
                  </div>
                  <div className={styles.waveformExample}>
                    <h4>Sawtooth Wave</h4>
                    <p>All harmonics present - bright, cutting sound</p>
                  </div>
                  <div className={styles.waveformExample}>
                    <h4>Square Wave</h4>
                    <p>Odd harmonics only - hollow, rich sound</p>
                  </div>
                  <div className={styles.waveformExample}>
                    <h4>Triangle Wave</h4>
                    <p>Few harmonics - mellow, flute-like sound</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Basic Sound Design</h3>
                <p>Create different timbres by adjusting these parameters:</p>
                <ol>
                  <li>Start with sine wave, add filter modulation</li>
                  <li>Try sawtooth for bright, aggressive sounds</li>
                  <li>Use square waves for hollow, woody sounds</li>
                  <li>Experiment with triangle for soft, mellow tones</li>
                </ol>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: Envelope Shaping</h3>
                <p>Learn how ADSR affects the sound:</p>
                <div className={styles.envelopeTips}>
                  <p>• <strong>Attack:</strong> How quickly sound reaches full volume</p>
                  <p>• <strong>Decay:</strong> How quickly sound drops to sustain level</p>
                  <p>• <strong>Sustain:</strong> Volume level while key is held</p>
                  <p>• <strong>Release:</strong> How quickly sound fades when key is released</p>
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
              <p>Click keys with mouse or use computer keyboard:</p>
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
                  <kbd>G</kbd><kbd>Y</kbd><kbd>H</kbd><kbd>U</kbd><kbd>J</kbd><kbd>K</kbd>
                </div>
                <div className={styles.keyboardRow}>
                  <span>G</span><span>G#</span><span>A</span><span>A#</span><span>B</span><span>C</span>
                </div>
              </div>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎛️ Synthesis Controls</h3>
              <ul>
                <li><strong>Waveform:</strong> Choose basic oscillator shape</li>
                <li><strong>Filter:</strong> Cutoff frequency for low-pass filter</li>
                <li><strong>ADSR:</strong> Attack, Decay, Sustain, Release envelope</li>
                <li><strong>Sequence:</strong> Automatic pattern playback</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>💡 Tips</h3>
              <ul>
                <li>Start simple and gradually add complexity</li>
                <li>Use headphones for better sound appreciation</li>
                <li>Experiment with extreme settings to understand each parameter</li>
                <li>Try to recreate familiar sounds (flute, trumpet, etc.)</li>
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
                  <span className={styles.achievementIcon}>🎛️</span>
                  <div>
                    <h4>First Sound</h4>
                    <p>Created your first synthesized sound</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎹</span>
                  <div>
                    <h4>Sound Designer</h4>
                    <p>Master all waveform types</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Synth Master</h4>
                    <p>Create 10 unique patches</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Sounds Created:</span>
                  <span className={styles.statValue}>12</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Techniques Learned:</span>
                  <span className={styles.statValue}>6</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Practice Time:</span>
                  <span className={styles.statValue}>1.8 hrs</span>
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

export default SynthesizerPage;