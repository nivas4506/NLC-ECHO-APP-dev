import { useState, useCallback } from 'react';
import styles from '../styles/BassGuitar.module.css';

const BassGuitar = ({ isOpen, onClose }) => {
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [selectedScale, setSelectedScale] = useState('pentatonic');
  const [rootNote, setRootNote] = useState('A');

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

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Bass Guitar Simulator</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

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

        <div className={styles.instructions}>
          <h3>How to Play:</h3>
          <p>• Click on any fret to play that note</p>
          <p>• Scale notes are highlighted in blue</p>
          <p>• Use Play Scale to hear the full scale</p>
          <p>• Try different scales and root notes</p>
          <p>• Focus on rhythm and groove when playing bass</p>
        </div>
      </div>
    </div>
  );
};

export default BassGuitar;