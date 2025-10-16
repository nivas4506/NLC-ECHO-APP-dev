import { useState, useCallback } from 'react';
import styles from '../styles/GuitarSimulator.module.css';

const GuitarSimulator = ({ isOpen, onClose }) => {
  const [selectedChord, setSelectedChord] = useState('C');
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [tuning, setTuning] = useState('standard'); // standard, dropD, openG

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
    'Dm': [[0, 0, 0, 2, 3, 1], 'D Minor']
  };

  // Note frequencies for guitar strings (approximate)
  const stringFrequencies = {
    'E': 82.41, 'F': 87.31, 'F#': 92.50, 'G': 98.00, 'G#': 103.83,
    'A': 110.00, 'A#': 116.54, 'B': 123.47, 'C': 130.81, 'C#': 138.59,
    'D': 146.83, 'D#': 155.56
  };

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

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Guitar Simulator</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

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

        <div className={styles.instructions}>
          <h3>How to Play:</h3>
          <p>• Click on any fret to play that note</p>
          <p>• Select different chords to see finger positions</p>
          <p>• Use the Play Chord button to hear the full chord</p>
          <p>• Try different tunings for various sounds</p>
        </div>
      </div>
    </div>
  );
};

export default GuitarSimulator;