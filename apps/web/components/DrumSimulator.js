import { useState, useCallback, useEffect } from 'react';
import styles from '../styles/DrumSimulator.module.css';

const DrumSimulator = ({ isOpen, onClose }) => {
  const [activeDrums, setActiveDrums] = useState(new Set());
  const [tempo, setTempo] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [selectedKit, setSelectedKit] = useState('acoustic');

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

  const [selectedPattern, setSelectedPattern] = useState('rock');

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

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Drum Simulator</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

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
              -
            </button>
            <span>{tempo} BPM</span>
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

        <div className={styles.instructions}>
          <h3>How to Play:</h3>
          <p>• Click on any drum to play it individually</p>
          <p>• Select different drum kits for various sounds</p>
          <p>• Choose rhythm patterns and use Play Pattern to hear them</p>
          <p>• Adjust tempo to change playback speed</p>
        </div>
      </div>
    </div>
  );
};

export default DrumSimulator;