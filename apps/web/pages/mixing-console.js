import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/MixingConsole.module.css'

const MixingConsolePage = () => {
  const [tracks, setTracks] = useState([
    { id: 1, name: 'Vocals', volume: 0.7, pan: 0, mute: false, solo: false, eq: { low: 0, mid: 0, high: 0 }, effects: { reverb: 0.3, delay: 0.2 } },
    { id: 2, name: 'Guitar', volume: 0.6, pan: -0.3, mute: false, solo: false, eq: { low: 0.2, mid: 0.1, high: 0.3 }, effects: { reverb: 0.4, delay: 0.1 } },
    { id: 3, name: 'Bass', volume: 0.8, pan: 0.1, mute: false, solo: false, eq: { low: 0.4, mid: 0, high: -0.2 }, effects: { reverb: 0.1, delay: 0 } },
    { id: 4, name: 'Drums', volume: 0.9, pan: 0, mute: false, solo: false, eq: { low: 0.3, mid: 0.2, high: 0.1 }, effects: { reverb: 0.2, delay: 0.3 } }
  ]);

  const [masterVolume, setMasterVolume] = useState(0.8);
  const [selectedTrack, setSelectedTrack] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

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

  const updateTrack = useCallback((trackId, updates) => {
    setTracks(prev => prev.map(track =>
      track.id === trackId ? { ...track, ...updates } : track
    ));
  }, []);

  const playTrack = useCallback((trackId) => {
    const track = tracks.find(t => t.id === trackId);
    if (!track || track.mute) return;

    // Simulate audio playback with oscillator
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const panNode = audioContext.createStereoPanner();

    oscillator.connect(gainNode);
    gainNode.connect(panNode);
    panNode.connect(audioContext.destination);

    // Different frequencies for different instruments
    const baseFreq = { 1: 440, 2: 330, 3: 165, 4: 220 }[trackId] || 440;
    oscillator.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
    oscillator.type = 'sawtooth';

    const volume = track.volume * masterVolume * (track.solo ? 1 : 1);
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    panNode.pan.setValueAtTime(track.pan, audioContext.currentTime);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  }, [tracks, masterVolume]);

  const playAllTracks = useCallback(() => {
    if (!isPlaying) return;

    tracks.forEach(track => {
      if (!track.mute && (!tracks.some(t => t.solo) || track.solo)) {
        setTimeout(() => playTrack(track.id), Math.random() * 500);
      }
    });

    setTimeout(playAllTracks, 1000);
  }, [isPlaying, tracks, playTrack]);

  const renderChannelStrip = (track) => (
    <div key={track.id} className={`${styles.channelStrip} ${selectedTrack === track.id ? styles.selected : ''}`}>
      <div className={styles.trackHeader}>
        <span className={styles.trackName}>{track.name}</span>
        <div className={styles.trackButtons}>
          <button
            className={`${styles.trackButton} ${track.mute ? styles.active : ''}`}
            onClick={() => updateTrack(track.id, { mute: !track.mute })}
          >
            M
          </button>
          <button
            className={`${styles.trackButton} ${track.solo ? styles.active : ''}`}
            onClick={() => updateTrack(track.id, { solo: !track.solo })}
          >
            S
          </button>
        </div>
      </div>

      <div className={styles.volumeFader}>
        <div className={styles.faderTrack}>
          <div
            className={styles.faderHandle}
            style={{ bottom: `${track.volume * 100}%` }}
            onClick={(e) => {
              const rect = e.currentTarget.parentElement.getBoundingClientRect();
              const y = e.clientY - rect.top;
              const percentage = Math.max(0, Math.min(1, 1 - (y / rect.height)));
              updateTrack(track.id, { volume: percentage });
            }}
          />
        </div>
        <span className={styles.volumeValue}>{Math.round(track.volume * 100)}%</span>
      </div>

      <div className={styles.panControl}>
        <input
          type="range"
          min="-1"
          max="1"
          step="0.1"
          value={track.pan}
          onChange={(e) => updateTrack(track.id, { pan: parseFloat(e.target.value) })}
        />
        <span className={styles.panValue}>{track.pan > 0 ? 'R' : track.pan < 0 ? 'L' : 'C'}</span>
      </div>

      <div className={styles.eqSection}>
        <div className={styles.eqControl}>
          <label>Low</label>
          <input
            type="range"
            min="-12"
            max="12"
            value={track.eq.low}
            onChange={(e) => updateTrack(track.id, { eq: { ...track.eq, low: parseInt(e.target.value) } })}
          />
          <span>{track.eq.low}dB</span>
        </div>
        <div className={styles.eqControl}>
          <label>Mid</label>
          <input
            type="range"
            min="-12"
            max="12"
            value={track.eq.mid}
            onChange={(e) => updateTrack(track.id, { eq: { ...track.eq, mid: parseInt(e.target.value) } })}
          />
          <span>{track.eq.mid}dB</span>
        </div>
        <div className={styles.eqControl}>
          <label>High</label>
          <input
            type="range"
            min="-12"
            max="12"
            value={track.eq.high}
            onChange={(e) => updateTrack(track.id, { eq: { ...track.eq, high: parseInt(e.target.value) } })}
          />
          <span>{track.eq.high}dB</span>
        </div>
      </div>

      <div className={styles.effectsSection}>
        <div className={styles.effectControl}>
          <label>Reverb</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={track.effects.reverb}
            onChange={(e) => updateTrack(track.id, { effects: { ...track.effects, reverb: parseFloat(e.target.value) } })}
          />
          <span>{Math.round(track.effects.reverb * 100)}%</span>
        </div>
        <div className={styles.effectControl}>
          <label>Delay</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={track.effects.delay}
            onChange={(e) => updateTrack(track.id, { effects: { ...track.effects, delay: parseFloat(e.target.value) } })}
          />
          <span>{Math.round(track.effects.delay * 100)}%</span>
        </div>
      </div>

      <button
        className={styles.playTrackButton}
        onClick={() => playTrack(track.id)}
      >
        Play
      </button>
    </div>
  );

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
          <p>Loading mixing console...</p>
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
          <p>Please log in to access the mixing console.</p>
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
        <title>Mixing Console - NLC ECHO</title>
        <meta name="description" content="Professional mixing console for learning audio production and mixing techniques" />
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
          <h1>🎛️ Virtual Mixing Console</h1>
          <p className={styles.subtitle}>
            Learn professional audio mixing techniques with our virtual console.
            Control volume, panning, EQ, and effects for each track to create balanced mixes.
          </p>
        </section>

        {/* Master Section */}
        <section className={styles.masterSection}>
          <div className={styles.masterVolume}>
            <label>Master Volume</label>
            <div className={styles.faderTrack}>
              <div
                className={styles.faderHandle}
                style={{ bottom: `${masterVolume * 100}%` }}
                onClick={(e) => {
                  const rect = e.currentTarget.parentElement.getBoundingClientRect();
                  const y = e.clientY - rect.top;
                  const percentage = Math.max(0, Math.min(1, 1 - (y / rect.height)));
                  setMasterVolume(percentage);
                }}
              />
            </div>
            <span>{Math.round(masterVolume * 100)}%</span>
          </div>

          <button
            className={`${styles.playAllButton} ${isPlaying ? styles.playing : ''}`}
            onClick={() => {
              setIsPlaying(!isPlaying);
              if (!isPlaying) {
                playAllTracks();
              }
            }}
          >
            {isPlaying ? 'Stop All' : 'Play All'}
          </button>
        </section>

        {/* Mixer Board */}
        <section className={styles.mixerSection}>
          <div className={styles.mixerBoard}>
            {tracks.map(renderChannelStrip)}
          </div>
        </section>

        {/* Learning Content */}
        <section className={styles.learningContent}>
          <div className={styles.contentGrid}>
            <div className={styles.theorySection}>
              <h2>🎛️ Mixing Fundamentals</h2>
              <div className={styles.theoryCard}>
                <h3>Getting Started</h3>
                <p>
                  Audio mixing is the art of balancing and enhancing individual tracks to create
                  a cohesive and professional-sounding final product. Our virtual mixing console
                  provides hands-on experience with industry-standard techniques.
                </p>
                <ul>
                  <li><strong>Volume:</strong> Control the relative loudness of each track</li>
                  <li><strong>Panning:</strong> Position tracks in the stereo field</li>
                  <li><strong>EQ:</strong> Shape the tonal balance of each instrument</li>
                  <li><strong>Effects:</strong> Add depth and space with reverb and delay</li>
                  <li><strong>Mute/Solo:</strong> Isolate tracks for detailed work</li>
                </ul>
              </div>

              <div className={styles.theoryCard}>
                <h3>Mixing Guidelines</h3>
                <p>Follow these principles for professional-sounding mixes:</p>
                <div className={styles.guidelines}>
                  <div className={styles.guideline}>
                    <h4>Balance</h4>
                    <p>Ensure all elements are heard clearly without one dominating others</p>
                  </div>
                  <div className={styles.guideline}>
                    <h4>Frequency Spectrum</h4>
                    <p>Carve out space for each instrument in the frequency range</p>
                  </div>
                  <div className={styles.guideline}>
                    <h4>Stereo Image</h4>
                    <p>Use panning to create width and separation between instruments</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.practiceSection}>
              <h2>🎯 Practice Exercises</h2>
              <div className={styles.exerciseCard}>
                <h3>Exercise 1: Basic Balance</h3>
                <p>Set up a balanced mix with these steps:</p>
                <ol>
                  <li>Start with drums at 80-90% volume as your foundation</li>
                  <li>Add bass guitar slightly lower (70-80%)</li>
                  <li>Bring in guitars and other instruments</li>
                  <li>Add vocals last, ensuring they're prominent</li>
                </ol>
              </div>

              <div className={styles.exerciseCard}>
                <h3>Exercise 2: EQ Techniques</h3>
                <p>Practice frequency shaping:</p>
                <div className={styles.eqTips}>
                  <p>• <strong>Vocals:</strong> Boost 2-5kHz for presence and clarity</p>
                  <p>• <strong>Bass:</strong> Low frequencies (60-250Hz) for warmth</p>
                  <p>• <strong>Guitar:</strong> Mid frequencies (800-2kHz) for attack</p>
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
              <h3>🎚️ Volume Control</h3>
              <p>Click and drag faders to adjust track volumes:</p>
              <ul>
                <li><strong>Master Fader:</strong> Overall mix volume</li>
                <li><strong>Track Faders:</strong> Individual instrument levels</li>
                <li><strong>Unity Gain:</strong> 75-80% is usually a good starting point</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎛️ EQ Section</h3>
              <p>Shape the tone of each track:</p>
              <ul>
                <li><strong>Low:</strong> Bass frequencies (mud control)</li>
                <li><strong>Mid:</strong> Body and presence of instruments</li>
                <li><strong>High:</strong> Clarity and brightness</li>
              </ul>
            </div>

            <div className={styles.instructionCard}>
              <h3>🎵 Effects & Panning</h3>
              <p>Add space and dimension:</p>
              <ul>
                <li><strong>Reverb:</strong> Creates sense of space and depth</li>
                <li><strong>Delay:</strong> Adds echo and rhythmic interest</li>
                <li><strong>Pan:</strong> Positions tracks in stereo field</li>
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
                    <h4>First Mix</h4>
                    <p>Created your first balanced mix</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.inProgress}`}>
                  <span className={styles.achievementIcon}>🎚️</span>
                  <div>
                    <h4>Mix Engineer</h4>
                    <p>Use all EQ and effect controls</p>
                  </div>
                </div>
                <div className={`${styles.achievement} ${styles.locked}`}>
                  <span className={styles.achievementIcon}>🎵</span>
                  <div>
                    <h4>Master Mixer</h4>
                    <p>Create 5 professional-quality mixes</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.progressCard}>
              <h3>📈 Statistics</h3>
              <div className={styles.statsList}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Mixes Created:</span>
                  <span className={styles.statValue}>3</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Techniques Learned:</span>
                  <span className={styles.statValue}>8</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Practice Time:</span>
                  <span className={styles.statValue}>2.5 hrs</span>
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

export default MixingConsolePage;