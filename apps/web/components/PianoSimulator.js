import { useState, useEffect, useCallback } from 'react';
import styles from '../styles/PianoSimulator.module.css';

const PianoSimulator = ({ isOpen, onClose }) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [sustain, setSustain] = useState(false);
  const [octave, setOctave] = useState(4);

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
    if (!isOpen) return;

    const key = event.key.toUpperCase();
    const keyMap = {
      'A': 'C', 'W': 'C#', 'S': 'D', 'E': 'D#', 'D': 'E', 'F': 'F',
      'T': 'F#', 'G': 'G', 'Y': 'G#', 'H': 'A', 'U': 'A#', 'J': 'B'
    };

    if (keyMap[key] && !activeKeys.has(keyMap[key])) {
      playNote(keyMap[key]);
    }
  }, [isOpen, activeKeys, playNote]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Virtual Piano Simulator</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <div className={styles.controls}>
          <div className={styles.octaveControls}>
            <label>Octave:</label>
            <button
              onClick={() => setOctave(Math.max(1, octave - 1))}
              disabled={octave <= 1}
            >
              -
            </button>
            <span>{octave}</span>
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

        <div className={styles.piano}>
          <div className={styles.whiteKeys}>
            {whiteKeys.map((note, index) => (
              <button
                key={`white-${note}-${octave}`}
                className={`${styles.whiteKey} ${activeKeys.has(note) ? styles.active : ''}`}
                onClick={() => playNote(note)}
              >
                {note}{octave}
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
                  {note}{octave}
                </button>
              ) : <div key={`spacer-${index}`} className={styles.spacer} />
            ))}
          </div>
        </div>

        <div className={styles.instructions}>
          <h3>How to Play:</h3>
          <p>Click keys with mouse or use keyboard:</p>
          <div className={styles.keyboardMap}>
            <div>A-W-S-E-D-F-T-G-Y-H-U-J</div>
            <div>C-C#-D-D#-E-F-F#-G-G#-A-A#-B</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PianoSimulator;