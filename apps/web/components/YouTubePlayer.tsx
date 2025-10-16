import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnd?: () => void;
  autoplay?: boolean;
  width?: string | number;
  height?: string | number;
}

export interface YouTubePlayerRef {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const YouTubePlayer = forwardRef<YouTubePlayerRef, YouTubePlayerProps>(({
  videoId,
  title,
  onPlay,
  onPause,
  onEnd,
  autoplay = false,
  width = '100%',
  height = 450,
}, ref) => {
  const playerRef = useRef<HTMLDivElement>(null);
  const [player, setPlayer] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);

  // Load YouTube IFrame API script
  useEffect(() => {
    console.log('YouTube Player useEffect triggered');
    console.log('YT available:', !!window.YT);
    console.log('YT.Player available:', !!(window.YT && window.YT.Player));
    console.log('Video ID:', videoId);

    if (window.YT && window.YT.Player) {
      console.log('YT already loaded, initializing player');
      initializePlayer();
      return;
    }

    // Load YouTube API script if not already loaded
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      console.log('Loading YouTube IFrame API script');
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onload = () => {
        console.log('YouTube API script loaded successfully');
        // Wait for the API to be ready
        if (window.YT && window.YT.Player) {
          console.log('YT.Player available, initializing player');
          initializePlayer();
        } else {
          console.log('YT.Player not available yet, setting callback');
          window.onYouTubeIframeAPIReady = () => {
            console.log('onYouTubeIframeAPIReady callback triggered');
            initializePlayer();
          };
        }
      };
      script.onerror = (error) => {
        console.error('Failed to load YouTube IFrame API script:', error);
      };
      document.body.appendChild(script);
    } else if (window.YT) {
      console.log('Script already exists and YT available, initializing player');
      initializePlayer();
    } else {
      console.log('Script exists but YT not available yet');
    }
  }, []);

  // Reinitialize player when videoId changes
  useEffect(() => {
    if (isReady && player && videoId) {
      try {
        player.loadVideoById(videoId);
      } catch (error) {
        console.error('Error loading video:', error);
        // Reinitialize player if there's an error
        if (playerRef.current) {
          player.destroy();
          setPlayer(null);
          setIsReady(false);
          initializePlayer();
        }
      }
    }
  }, [videoId, isReady, player]);

  const initializePlayer = () => {
    if (!playerRef.current || !window.YT || !window.YT.Player) {
      console.error('YouTube API not ready or player ref not available');
      console.log('playerRef.current:', playerRef.current);
      console.log('window.YT:', window.YT);
      console.log('window.YT.Player:', window.YT?.Player);
      return;
    }

    if (!videoId) {
      console.error('No video ID provided');
      return;
    }

    // Validate video ID format (should be 11 characters, alphanumeric + - and _)
    const validVideoId = /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? videoId : 'dQw4w9WgXcQ'; // Rickroll as fallback
    if (validVideoId !== videoId) {
      console.warn('Invalid video ID format, using fallback:', videoId, '->', validVideoId);
    }

    try {
      console.log('Initializing YouTube player for video:', validVideoId);
      console.log('Player element:', playerRef.current);

      // Clear any existing content
      playerRef.current.innerHTML = '';

      const newPlayer = new window.YT.Player(playerRef.current, {
        height: height,
        width: width,
        videoId: validVideoId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
          enablejsapi: 1,
        },
        events: {
          onReady: (event: any) => {
            console.log('YouTube player ready for video:', validVideoId);
            setIsReady(true);
            setPlayer(event.target);
          },
          onStateChange: (event: any) => {
            console.log('Player state changed:', event.data, 'for video:', validVideoId);
            switch (event.data) {
              case window.YT.PlayerState.UNSTARTED:
                console.log('Player unstarted');
                break;
              case window.YT.PlayerState.ENDED:
                console.log('Player ended');
                onEnd?.();
                break;
              case window.YT.PlayerState.PLAYING:
                console.log('Player playing');
                onPlay?.();
                break;
              case window.YT.PlayerState.PAUSED:
                console.log('Player paused');
                onPause?.();
                break;
              case window.YT.PlayerState.BUFFERING:
                console.log('Player buffering');
                break;
              case window.YT.PlayerState.CUED:
                console.log('Player cued');
                break;
            }
          },
          onError: (event: any) => {
            console.error('YouTube player error:', event.data, 'for video:', validVideoId);
            console.error('Error details:', event);
          },
        },
      });
    } catch (error) {
      console.error('Error initializing YouTube player:', error);
    }
  };

  // Player control methods
  const playVideo = () => {
    if (player && isReady) {
      player.playVideo();
    }
  };

  const pauseVideo = () => {
    if (player && isReady) {
      player.pauseVideo();
    }
  };

  const stopVideo = () => {
    if (player && isReady) {
      player.stopVideo();
    }
  };

  const seekTo = (seconds: number) => {
    if (player && isReady) {
      player.seekTo(seconds, true);
    }
  };

  const setVolume = (volume: number) => {
    if (player && isReady) {
      player.setVolume(volume);
    }
  };

  const getCurrentTime = () => {
    if (player && isReady) {
      return player.getCurrentTime();
    }
    return 0;
  };

  const getDuration = () => {
    if (player && isReady) {
      return player.getDuration();
    }
    return 0;
  };

  // Expose player methods to parent component
  useImperativeHandle(ref, () => ({
    playVideo,
    pauseVideo,
    stopVideo,
    seekTo,
    setVolume,
    getCurrentTime,
    getDuration,
  }));

  return (
    <div className="youtube-player-container">
      <div
        ref={playerRef}
        className="youtube-player"
        style={{
          background: '#000',
          minHeight: '450px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />
      {!isReady && (
        <div className="youtube-player-loading">
          <div className="loading-spinner" />
          <p>Loading player for video: {videoId}...</p>
          <p style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '0.5rem' }}>
            YouTube API: {window.YT ? 'Loaded' : 'Loading...'}
          </p>
          <button
            onClick={() => {
              console.log('Testing with known working video...');
              // Force test with a known working video
              if (window.YT && window.YT.Player && playerRef.current) {
                try {
                  const testPlayer = new window.YT.Player(playerRef.current, {
                    height: '450',
                    width: '100%',
                    videoId: 'dQw4w9WgXcQ', // Rickroll - known working video
                    playerVars: {
                      autoplay: 0,
                      controls: 1,
                      rel: 0,
                      modestbranding: 1,
                      playsinline: 1,
                      origin: window.location.origin,
                    },
                    events: {
                      onReady: () => {
                        console.log('Test player ready!');
                        setIsReady(true);
                        setPlayer(testPlayer);
                      },
                      onError: (e: any) => console.error('Test player error:', e),
                    },
                  });
                } catch (error) {
                  console.error('Error creating test player:', error);
                }
              }
            }}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              background: '#ff6b6b',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Test with Known Video
          </button>
        </div>
      )}
      {isReady && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(0, 255, 0, 0.8)',
          color: '#000',
          padding: '5px 10px',
          borderRadius: '5px',
          fontSize: '0.8rem',
          zIndex: 1000
        }}>
          Player Ready
        </div>
      )}
    </div>
  );
});

YouTubePlayer.displayName = 'YouTubePlayer';

export default YouTubePlayer;