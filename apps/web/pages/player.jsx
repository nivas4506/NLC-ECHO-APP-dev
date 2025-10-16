import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import YouTubePlayer from '../components/YouTubePlayer'
import PlayerControls from '../components/PlayerControls'

export default function Player() {
  const [currentVideo, setCurrentVideo] = useState(null)
  const [playlist, setPlaylist] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [volume, setVolume] = useState(75)
  const [isMuted, setIsMuted] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [repeatMode, setRepeatMode] = useState(0)
  const router = useRouter()
  const playerRef = useRef()

  useEffect(() => {
    // Get video and playlist data from router query or localStorage
    const { video, playlist: playlistData, index } = router.query

    if (video) {
      try {
        const videoData = typeof video === 'string' ? JSON.parse(video) : video
        setCurrentVideo(videoData)
        setCurrentTrackIndex(parseInt(index) || 0)
      } catch (error) {
        console.error('Error parsing video data:', error)
      }
    }

    if (playlistData) {
      try {
        const playlistArray = typeof playlistData === 'string' ? JSON.parse(playlistData) : playlistData
        setPlaylist(playlistArray)
      } catch (error) {
        console.error('Error parsing playlist data:', error)
      }
    }

    // Also check localStorage for playlist data
    const savedPlaylist = localStorage.getItem('currentPlaylist')
    if (savedPlaylist && !playlistData) {
      try {
        setPlaylist(JSON.parse(savedPlaylist))
      } catch (error) {
        console.error('Error parsing saved playlist:', error)
      }
    }
  }, [router.query])

  const handlePlay = () => {
    setIsPlaying(true)
  }

  const handlePause = () => {
    setIsPlaying(false)
  }

  const handleNext = () => {
    if (playlist.length === 0) return

    if (repeatMode === 2) {
      // Repeat one - stay on current track
      return
    }

    let nextIndex
    if (isShuffled) {
      // Shuffle mode - pick random track
      do {
        nextIndex = Math.floor(Math.random() * playlist.length)
      } while (nextIndex === currentTrackIndex && playlist.length > 1)
    } else {
      nextIndex = currentTrackIndex + 1
      if (nextIndex >= playlist.length) {
        if (repeatMode === 1) {
          // Repeat all - go to first track
          nextIndex = 0
        } else {
          // No repeat - stay at last track
          return
        }
      }
    }

    const nextTrack = playlist[nextIndex]
    setCurrentVideo(nextTrack)
    setCurrentTrackIndex(nextIndex)

    // Update URL without page reload
    router.replace({
      pathname: '/player',
      query: {
        video: JSON.stringify(nextTrack),
        playlist: JSON.stringify(playlist),
        index: nextIndex
      }
    }, undefined, { shallow: true })
  }

  const handlePrevious = () => {
    if (playlist.length === 0) return

    if (repeatMode === 2) {
      // Repeat one - stay on current track
      return
    }

    let prevIndex
    if (isShuffled) {
      // Shuffle mode - pick random track
      do {
        prevIndex = Math.floor(Math.random() * playlist.length)
      } while (prevIndex === currentTrackIndex && playlist.length > 1)
    } else {
      prevIndex = currentTrackIndex - 1
      if (prevIndex < 0) {
        if (repeatMode === 1) {
          // Repeat all - go to last track
          prevIndex = playlist.length - 1
        } else {
          // No repeat - stay at first track
          return
        }
      }
    }

    const prevTrack = playlist[prevIndex]
    setCurrentVideo(prevTrack)
    setCurrentTrackIndex(prevIndex)

    // Update URL without page reload
    router.replace({
      pathname: '/player',
      query: {
        video: JSON.stringify(prevTrack),
        playlist: JSON.stringify(playlist),
        index: prevIndex
      }
    }, undefined, { shallow: true })
  }

  const addToPlaylist = (video) => {
    if (!playlist.find(track => track.id === video.id)) {
      const newPlaylist = [...playlist, video]
      setPlaylist(newPlaylist)
      localStorage.setItem('currentPlaylist', JSON.stringify(newPlaylist))

      // Update URL with new playlist
      router.replace({
        pathname: '/player',
        query: {
          ...router.query,
          playlist: JSON.stringify(newPlaylist)
        }
      }, undefined, { shallow: true })
    }
  }

  const removeFromPlaylist = (videoId) => {
    const newPlaylist = playlist.filter(track => track.id !== videoId)
    setPlaylist(newPlaylist)
    localStorage.setItem('currentPlaylist', JSON.stringify(newPlaylist))

    // Update current track index if necessary
    if (currentTrackIndex >= newPlaylist.length && newPlaylist.length > 0) {
      setCurrentTrackIndex(newPlaylist.length - 1)
      setCurrentVideo(newPlaylist[newPlaylist.length - 1])
    }

    // Update URL with new playlist
    router.replace({
      pathname: '/player',
      query: {
        ...router.query,
        playlist: JSON.stringify(newPlaylist),
        index: Math.min(currentTrackIndex, newPlaylist.length - 1)
      }
    }, undefined, { shallow: true })
  }

  const goBack = () => {
    router.back()
  }

  if (!currentVideo) {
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
          <h2>Loading player...</h2>
          <button onClick={goBack} style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#00d4ff',
            color: '#000',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>{currentVideo.title} - Music Player</title>
        <meta name="description" content={`Now playing: ${currentVideo.title} by ${currentVideo.artist}`} />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        color: 'white',
        padding: '2rem'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <button onClick={goBack} style={{
            background: 'transparent',
            color: '#00d4ff',
            border: '2px solid #00d4ff',
            padding: '0.5rem 1rem',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}>
            ← Back to Music
          </button>

          <Link href="/music" style={{
            background: '#00d4ff',
            color: '#000',
            padding: '0.5rem 1rem',
            borderRadius: '5px',
            textDecoration: 'none',
            fontWeight: 'bold'
          }}>
            🎵 NLC ECHO
          </Link>
        </div>

        {/* Main Player Section */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '20px',
          padding: '2rem',
          border: '2px solid #00d4ff'
        }}>
          {/* Video Player */}
          <div style={{
            background: '#000',
            borderRadius: '12px',
            padding: '1rem',
            marginBottom: '2rem'
          }}>
            <YouTubePlayer
              ref={playerRef}
              videoId={currentVideo.youtubeId}
              title={currentVideo.title}
              autoplay={isPlaying}
              onPlay={handlePlay}
              onPause={handlePause}
              onEnd={handleNext}
            />
          </div>

          {/* Player Controls */}
          <PlayerControls
            playerRef={playerRef}
            currentVideo={currentVideo}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onPause={handlePause}
            onNext={handleNext}
            onPrevious={handlePrevious}
            hasNext={currentTrackIndex < playlist.length - 1 || repeatMode > 0}
            hasPrevious={currentTrackIndex > 0 || repeatMode > 0}
            playlistLength={playlist.length}
            currentIndex={currentTrackIndex}
          />

          {/* Current Track Info */}
          <div style={{
            textAlign: 'center',
            marginTop: '2rem',
            padding: '1rem',
            background: 'rgba(0, 255, 255, 0.1)',
            borderRadius: '10px'
          }}>
            <h2 style={{ margin: '0 0 0.5rem 0', color: '#00d4ff' }}>
              {currentVideo.title}
            </h2>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
              by {currentVideo.artist}
            </p>
            {currentVideo.genre && (
              <span style={{
                background: '#00d4ff',
                color: '#000',
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.9rem',
                fontWeight: 'bold'
              }}>
                {currentVideo.genre}
              </span>
            )}
          </div>

          {/* Playlist Section */}
          {playlist.length > 0 && (
            <div style={{
              marginTop: '2rem',
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '10px',
              padding: '1rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#00d4ff' }}>
                Playlist ({playlist.length} tracks)
              </h3>
              <div style={{
                maxHeight: '300px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}>
                {playlist.map((track, index) => (
                  <div
                    key={track.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: index === currentTrackIndex ? '#00d4ff' : 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      color: index === currentTrackIndex ? '#000' : '#fff'
                    }}
                    onClick={() => {
                      setCurrentVideo(track)
                      setCurrentTrackIndex(index)
                      router.replace({
                        pathname: '/player',
                        query: {
                          video: JSON.stringify(track),
                          playlist: JSON.stringify(playlist),
                          index: index
                        }
                      }, undefined, { shallow: true })
                    }}
                  >
                    <span style={{
                      marginRight: '1rem',
                      fontWeight: 'bold',
                      minWidth: '30px'
                    }}>
                      {index + 1}
                    </span>
                    <img
                      src={track.thumbnail}
                      alt={track.title}
                      style={{
                        width: '60px',
                        height: '45px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                        marginRight: '1rem'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold' }}>{track.title}</div>
                      <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                        {track.artist} • {track.duration}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeFromPlaylist(track.id)
                      }}
                      style={{
                        background: 'transparent',
                        color: 'inherit',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.2rem',
                        padding: '0.25rem'
                      }}
                      title="Remove from playlist"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}