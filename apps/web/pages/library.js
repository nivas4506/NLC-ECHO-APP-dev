import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import styles from '../styles/Library.module.css'

export default function Library() {
  const [activeTab, setActiveTab] = useState('tracks')
  const [libraryTracks] = useState([
    { id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', dateAdded: '2024-01-15' },
    { id: 2, title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', genre: 'Pop', dateAdded: '2024-01-14' },
    { id: 3, title: 'Billie Jean', artist: 'Michael Jackson', duration: '4:54', genre: 'Pop', dateAdded: '2024-01-13' },
  ])

  const [playlists] = useState([
    { id: 1, name: 'My Favorites', trackCount: 25, duration: '1h 45m' },
    { id: 2, name: 'Workout Mix', trackCount: 18, duration: '1h 12m' },
    { id: 3, name: 'Chill Vibes', trackCount: 32, duration: '2h 8m' },
  ])

  const [albums] = useState([
    { id: 1, title: 'Thriller', artist: 'Michael Jackson', year: '1982', trackCount: 9 },
    { id: 2, title: 'Abbey Road', artist: 'The Beatles', year: '1969', trackCount: 17 },
    { id: 3, title: 'Rumours', artist: 'Fleetwood Mac', year: '1977', trackCount: 11 },
  ])

  return (
    <div className={styles.container}>
      <Head>
        <title>My Library - Music Streaming Learning Studio</title>
        <meta name="description" content="Your personal music collection and playlists" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <Link href="/">
              <h1>🎵 Music Studio</h1>
            </Link>
          </div>
          <div className={styles.navLinks}>
            <Link href="/" className={styles.navLink}>Home</Link>
            <Link href="/search" className={styles.navLink}>Search</Link>
            <Link href="/library" className={`${styles.navLink} ${styles.active}`}>Library</Link>
            <Link href="/learning" className={styles.navLink}>Learning</Link>
            <Link href="/ai-assistant" className={styles.navLink}>AI Assistant</Link>
            <Link href="/profile" className={styles.navLink}>Profile</Link>
            <Link href="/settings" className={styles.navLink}>Settings</Link>
          </div>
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
        <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
      </footer>
    </div>
  )
}