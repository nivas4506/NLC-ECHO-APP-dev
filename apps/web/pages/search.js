import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Search.module.css'

export default function Search() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const router = useRouter()

  useEffect(() => {
    // Check authentication status on component mount
    const authStatus = localStorage.getItem('isAuthenticated')
    const userData = localStorage.getItem('user')

    if (authStatus === 'true' && userData) {
      setIsAuthenticated(true)
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
    setUser(null)
    router.push('/')
  }

  // Mock data for demonstration
  const mockTracks = [
    { id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock' },
    { id: 2, title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', genre: 'Pop' },
    { id: 3, title: 'Billie Jean', artist: 'Michael Jackson', duration: '4:54', genre: 'Pop' },
    { id: 4, title: 'Hotel California', artist: 'Eagles', duration: '6:30', genre: 'Rock' },
    { id: 5, title: 'Stairway to Heaven', artist: 'Led Zeppelin', duration: '8:02', genre: 'Rock' },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      const filteredTracks = mockTracks.filter(track => 
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.genre.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setSearchResults(filteredTracks)
      setIsLoading(false)
    }, 500)
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Search - Music Streaming Learning Studio</title>
        <meta name="description" content="Search for your favorite music and artists" />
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
            <Link href="/search" className={`${styles.navLink} ${styles.active}`}>Search</Link>
            <Link href="/library" className={styles.navLink}>Library</Link>
            <Link href="/learning" className={styles.navLink}>Learning</Link>
            <Link href="/ai-assistant" className={styles.navLink}>AI Assistant</Link>
            {isAuthenticated ? (
              <>
                <span className={styles.userGreeting}>Welcome, {user?.name}!</span>
                <button onClick={handleLogout} className={styles.logoutButton}>
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className={styles.loginButton}>
                Login
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.searchSection}>
          <h1>Search Music</h1>
          <p>Discover your next favorite song</p>
          
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchInputContainer}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by song, artist, or genre..."
                className={styles.searchInput}
              />
              <button type="submit" className={styles.searchButton} disabled={isLoading}>
                {isLoading ? '🔄' : '🔍'}
              </button>
            </div>
          </form>
        </section>

        <section className={styles.resultsSection}>
          {searchQuery && (
            <div className={styles.searchInfo}>
              <p>Search results for: <strong>"{searchQuery}"</strong></p>
              <p className={styles.resultsCount}>{searchResults.length} track{searchResults.length !== 1 ? 's' : ''} found</p>
            </div>
          )}

          {isLoading && (
            <div className={styles.loading}>
              <p>Searching...</p>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className={styles.resultsGrid}>
              {searchResults.map((track) => (
                <div key={track.id} className={styles.trackCard}>
                  <div className={styles.trackInfo}>
                    <h3>{track.title}</h3>
                    <p className={styles.artist}>{track.artist}</p>
                    <p className={styles.genre}>{track.genre}</p>
                    <p className={styles.duration}>{track.duration}</p>
                  </div>
                  <div className={styles.trackActions}>
                    <button className={styles.playButton}>▶️ Play</button>
                    <button className={styles.addButton}>➕ Add to Library</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && searchQuery && searchResults.length === 0 && (
            <div className={styles.noResults}>
              <p>No tracks found for "{searchQuery}"</p>
              <p>Try searching with different keywords</p>
            </div>
          )}

          {!searchQuery && (
            <div className={styles.suggestions}>
              <h2>Popular Searches</h2>
              <div className={styles.suggestionTags}>
                <span className={styles.suggestionTag} onClick={() => setSearchQuery('rock')}>Rock</span>
                <span className={styles.suggestionTag} onClick={() => setSearchQuery('pop')}>Pop</span>
                <span className={styles.suggestionTag} onClick={() => setSearchQuery('jazz')}>Jazz</span>
                <span className={styles.suggestionTag} onClick={() => setSearchQuery('classical')}>Classical</span>
                <span className={styles.suggestionTag} onClick={() => setSearchQuery('electronic')}>Electronic</span>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
      </footer>
    </div>
  )
}