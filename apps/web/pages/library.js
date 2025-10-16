import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Library.module.css'

export default function Library() {
   const [activeTab, setActiveTab] = useState('tracks')
   const [isAuthenticated, setIsAuthenticated] = useState(false)
   const [user, setUser] = useState(null)
   const [loading, setLoading] = useState(true)
   const [libraryTracks, setLibraryTracks] = useState([])
   const [playlists, setPlaylists] = useState([])
   const [albums, setAlbums] = useState([])
   const router = useRouter()

   useEffect(() => {
     // Check authentication status
     const authStatus = localStorage.getItem('isAuthenticated')
     const userData = localStorage.getItem('user')

     if (authStatus === 'true' && userData) {
       setIsAuthenticated(true)
       setUser(JSON.parse(userData))
     } else {
       // Redirect to login if not authenticated
       router.push('/login')
       return
     }

     // Load user's library data
     loadLibraryData()
     setLoading(false)
   }, [])

   const loadLibraryData = () => {
     // Load from localStorage or API
     const savedTracks = localStorage.getItem('userLibraryTracks')
     const savedPlaylists = localStorage.getItem('userPlaylists')
     const savedAlbums = localStorage.getItem('userAlbums')

     if (savedTracks) {
       setLibraryTracks(JSON.parse(savedTracks))
     } else {
       // Default tracks if none saved
       const defaultTracks = [
         { id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', dateAdded: '2024-01-15' },
         { id: 2, title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', genre: 'Pop', dateAdded: '2024-01-14' },
         { id: 3, title: 'Billie Jean', artist: 'Michael Jackson', duration: '4:54', genre: 'Pop', dateAdded: '2024-01-13' },
       ]
       setLibraryTracks(defaultTracks)
       localStorage.setItem('userLibraryTracks', JSON.stringify(defaultTracks))
     }

     if (savedPlaylists) {
       setPlaylists(JSON.parse(savedPlaylists))
     } else {
       const defaultPlaylists = [
         { id: 1, name: 'My Favorites', trackCount: 25, duration: '1h 45m' },
         { id: 2, name: 'Workout Mix', trackCount: 18, duration: '1h 12m' },
         { id: 3, name: 'Chill Vibes', trackCount: 32, duration: '2h 8m' },
       ]
       setPlaylists(defaultPlaylists)
       localStorage.setItem('userPlaylists', JSON.stringify(defaultPlaylists))
     }

     if (savedAlbums) {
       setAlbums(JSON.parse(savedAlbums))
     } else {
       const defaultAlbums = [
         { id: 1, title: 'Thriller', artist: 'Michael Jackson', year: '1982', trackCount: 9 },
         { id: 2, title: 'Abbey Road', artist: 'The Beatles', year: '1969', trackCount: 17 },
         { id: 3, title: 'Rumours', artist: 'Fleetwood Mac', year: '1977', trackCount: 11 },
       ]
       setAlbums(defaultAlbums)
       localStorage.setItem('userAlbums', JSON.stringify(defaultAlbums))
     }
   }

   const handleLogout = () => {
     localStorage.removeItem('isAuthenticated')
     localStorage.removeItem('user')
     setIsAuthenticated(false)
     setUser(null)
     router.push('/')
   }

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
           <p>Loading your library...</p>
         </div>
         <style jsx>{`
           @keyframes spin {
             0% { transform: rotate(0deg); }
             100% { transform: rotate(360deg); }
           }
         `}</style>
       </div>
     )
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
           <p>Please log in to access your library.</p>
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
     )
   }

  return (
    <div className={styles.container}>
      <Head>
        <title>My Library - NLC ECHO</title>
        <meta name="description" content="Your personal music collection and playlists" />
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
            color: '#00d4ff',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
          }}>
            Library
          </Link>
          <Link href="/learning" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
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
        <section className={styles.libraryHeader}>
          <h1>My Library</h1>
          <p>Your personal music collection</p>
        </section>

        <section className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'tracks' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('tracks')}
          >
            Tracks ({libraryTracks.length})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'playlists' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('playlists')}
          >
            Playlists ({playlists.length})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'albums' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('albums')}
          >
            Albums ({albums.length})
          </button>
        </section>

        <section className={styles.content}>
          {activeTab === 'tracks' && (
            <div className={styles.tracksSection}>
              <div className={styles.sectionHeader}>
                <h2>Liked Tracks</h2>
                <button className={styles.createButton}>➕ Add New Track</button>
              </div>
              
              <div className={styles.tracksList}>
                {libraryTracks.map((track) => (
                  <div key={track.id} className={styles.trackItem}>
                    <div className={styles.trackMain}>
                      <div className={styles.trackInfo}>
                        <h3>{track.title}</h3>
                        <p className={styles.artist}>{track.artist}</p>
                      </div>
                      <div className={styles.trackMeta}>
                        <span className={styles.genre}>{track.genre}</span>
                        <span className={styles.duration}>{track.duration}</span>
                        <span className={styles.dateAdded}>Added: {track.dateAdded}</span>
                      </div>
                    </div>
                    <div className={styles.trackActions}>
                      <button className={styles.playButton}>▶️</button>
                      <button className={styles.moreButton}>⋮</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'playlists' && (
            <div className={styles.playlistsSection}>
              <div className={styles.sectionHeader}>
                <h2>My Playlists</h2>
                <button className={styles.createButton}>➕ Create Playlist</button>
              </div>
              
              <div className={styles.playlistsGrid}>
                {playlists.map((playlist) => (
                  <div key={playlist.id} className={styles.playlistCard}>
                    <div className={styles.playlistIcon}>🎵</div>
                    <div className={styles.playlistInfo}>
                      <h3>{playlist.name}</h3>
                      <p className={styles.playlistStats}>
                        {playlist.trackCount} tracks • {playlist.duration}
                      </p>
                    </div>
                    <div className={styles.playlistActions}>
                      <button className={styles.playButton}>▶️</button>
                      <button className={styles.editButton}>✏️</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'albums' && (
            <div className={styles.albumsSection}>
              <div className={styles.sectionHeader}>
                <h2>My Albums</h2>
                <button className={styles.createButton}>➕ Add Album</button>
              </div>
              
              <div className={styles.albumsGrid}>
                {albums.map((album) => (
                  <div key={album.id} className={styles.albumCard}>
                    <div className={styles.albumCover}>💿</div>
                    <div className={styles.albumInfo}>
                      <h3>{album.title}</h3>
                      <p className={styles.albumArtist}>{album.artist}</p>
                      <p className={styles.albumYear}>{album.year} • {album.trackCount} tracks</p>
                    </div>
                    <div className={styles.albumActions}>
                      <button className={styles.playButton}>▶️</button>
                      <button className={styles.moreButton}>⋮</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className={styles.stats}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <h3>{libraryTracks.length}</h3>
              <p>Total Tracks</p>
            </div>
            <div className={styles.statCard}>
              <h3>{playlists.length}</h3>
              <p>Playlists</p>
            </div>
            <div className={styles.statCard}>
              <h3>{albums.length}</h3>
              <p>Albums</p>
            </div>
            <div className={styles.statCard}>
              <h3>12h 34m</h3>
              <p>Total Duration</p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2025 NLC ECHO. All rights reserved.</p>
      </footer>
    </div>
  )
}