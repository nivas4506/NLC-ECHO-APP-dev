import { useState, useCallback } from 'react';
import styles from '../styles/MixingConsole.module.css';

const MixingConsole = ({ isOpen, onClose }) => {
  const [tracks, setTracks] = useState([
    { id: 1, name: 'Vocals', volume: 0.7, pan: 0, mute: false, solo: false, eq: { low: 0, mid: 0, high: 0 }, effects: { reverb: 0.3, delay: 0.2 } },
    { id: 2, name: 'Guitar', volume: 0.6, pan: -0.3, mute: false, solo: false, eq: { low: 0.2, mid: 0.1, high: 0.3 }, effects: { reverb: 0.4, delay: 0.1 } },
    { id: 3, name: 'Bass', volume: 0.8, pan: 0.1, mute: false, solo: false, eq: { low: 0.4, mid: 0, high: -0.2 }, effects: { reverb: 0.1, delay: 0 } },
    { id: 4, name: 'Drums', volume: 0.9, pan: 0, mute: false, solo: false, eq: { low: 0.3, mid: 0.2, high: 0.1 }, effects: { reverb: 0.2, delay: 0.3 } }
  ]);

  const [masterVolume, setMasterVolume] = useState(0.8);
  const [selectedTrack, setSelectedTrack] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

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

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2>Mixing Console</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <div className={styles.masterSection}>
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
        </div>

        <div className={styles.mixerBoard}>
          {tracks.map(renderChannelStrip)}
        </div>

        <div className={styles.instructions}>
          <h3>How to Use:</h3>
          <p>• Adjust volume faders to control track levels</p>
          <p>• Use pan controls to position tracks in stereo field</p>
          <p>• EQ section: Boost/cut Low, Mid, and High frequencies</p>
          <p>• Effects: Add reverb and delay to tracks</p>
          <p>• Mute/Solo buttons for track management</p>
          <p>• Click Play on individual tracks or Play All</p>
        </div>
      </div>
    </div>
  );
};

export default MixingConsole;