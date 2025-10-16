import React, { useState, useEffect, useCallback } from 'react';
import { YouTubePlayerRef } from './YouTubePlayer';

interface PlayerControlsProps {
  playerRef: React.RefObject<YouTubePlayerRef>;
  currentVideo: {
    title: string;
    artist: string;
    duration: string;
  } | null;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
  playlistLength: number;
  currentIndex: number;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  playerRef,
  currentVideo,
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious,
  playlistLength,
  currentIndex,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  // Update time display
  useEffect(() => {
    if (!playerRef.current) return;

    const interval = setInterval(() => {
      const current = playerRef.current?.getCurrentTime() || 0;
      const total = playerRef.current?.getDuration() || 0;
      setCurrentTime(current);
      setDuration(total);
    }, 1000);

    return () => clearInterval(interval);
  }, [playerRef, isPlaying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current || duration === 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const progressWidth = rect.width;
    const clickPercentage = clickX / progressWidth;
    const newTime = clickPercentage * duration;

    playerRef.current.seekTo(newTime);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    if (playerRef.current) {
      playerRef.current.setVolume(newVolume);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      handleVolumeChange(volume);
    } else {
      handleVolumeChange(0);
    }
    setIsMuted(!isMuted);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      onPause();
    } else {
      onPlay();
    }
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player-controls-container">
      {/* Track Info */}
      <div className="track-info">
        <h3>{currentVideo?.title || 'No track selected'}</h3>
        <p>{currentVideo?.artist || 'Unknown artist'}</p>
      </div>

      {/* Main Controls */}
      <div className="main-controls">
        <button
          className="control-btn"
          onClick={onPrevious}
          disabled={!hasPrevious}
          title="Previous Track"
        >
          ⏮️
        </button>

        <button
          className="play-pause-btn"
          onClick={handlePlayPause}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>

        <button
          className="control-btn"
          onClick={onNext}
          disabled={!hasNext}
          title="Next Track"
        >
          ⏭️
        </button>
      </div>

      {/* Progress Bar */}
      <div className="progress-section">
        <div className="time-display">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <div
          className="progress-bar"
          onClick={handleProgressClick}
        >
          <div
            className="progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
          <div
            className="progress-handle"
            style={{ left: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Volume Control */}
      <div className="volume-section">
        <button
          className="volume-btn"
          onClick={toggleMute}
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        <div className="volume-control">
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
            className="volume-slider"
          />
          <span className="volume-level">{isMuted ? 0 : volume}%</span>
        </div>
      </div>

      {/* Playlist Info */}
      {playlistLength > 1 && (
        <div className="playlist-info">
          <p>Track {currentIndex + 1} of {playlistLength}</p>
        </div>
      )}
    </div>
  );
};

export default PlayerControls;