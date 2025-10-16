import { useState, useCallback, useEffect } from 'react';
import styles from '../styles/Synthesizer.module.css';

const Synthesizer = ({ isOpen, onClose }) => {
  const [oscillators, setOscillators] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waveform, setWaveform] = useState('sine');
  const [filterFreq, setFilterFreq] = useState(1000);
  const [resonance, setResonance] = useState(1);
  const [attack, setAttack] = useState(0.1);
  const [decay, setDecay] = useState(0.3);
  const [sustain, setSustain] = useState(0.5);
  const [release, setRelease] = useState(0.5);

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
    if (!isOpen) return;

    const key = event.key.toLowerCase();
    const note = notes.find(n => n.key === key);

    if (note && !event.repeat) {
      playNote(note.freq);
    }
  }, [isOpen, notes, playNote]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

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

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Synthesizer</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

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

        <div className={styles.visualizer}>
          <div className={styles.waveformDisplay}>
            <div className={styles.wave} style={{ animationDuration: `${60/120}s` }}>
              {waveform === 'sine' && 'Sine Wave'}
              {waveform === 'sawtooth' && 'Sawtooth Wave'}
              {waveform === 'square' && 'Square Wave'}
              {waveform === 'triangle' && 'Triangle Wave'}
            </div>
          </div>
        </div>

        <div className={styles.instructions}>
          <h3>How to Play:</h3>
          <p>• Click keys or use computer keyboard (A,S,D,F,G,H,J,K keys)</p>
          <p>• Adjust waveform for different timbres</p>
          <p>• Use filter cutoff to shape the sound</p>
          <p>• Envelope controls: Attack, Decay, Sustain, Release</p>
          <p>• Play Sequence for automatic pattern playback</p>
        </div>
      </div>
    </div>
  );
};

export default Synthesizer;