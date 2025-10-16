import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import styles from '../styles/Home.module.css'

export default function Home() {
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

  return (
    <div className={styles.container}>
      <Head>
        <title>NLC ECHO - Next-Gen Music Platform</title>
        <meta name="description" content="A next-gen music platform combining streaming, interactive learning, and collaborative composition" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <Link href="/">
              <h1>🎵 NLC ECHO</h1>
            </Link>
          </div>
          <div className={styles.navLinks}>
            <Link href="/" className={styles.navLink}>Home</Link>
            <Link href="/music" className={styles.navLink}>Music</Link>
            <Link href="/library" className={styles.navLink}>Library</Link>
            <Link href="/learning" className={styles.navLink}>Learning</Link>
            <Link href="/profile" className={styles.navLink}>Profile</Link>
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
        <section className={styles.hero}>
          <div>
            <h1>Welcome to NLC ECHO</h1>
          </div>
          <div>
            <p className={styles.subtitle}>
              A next-gen music platform combining streaming, interactive learning, and collaborative composition
            </p>
          </div>
          {!isAuthenticated && (
            <div className={styles.authPrompt}>
              <Link href="/login" className={styles.primaryButton}>
                🚪 Get Started - Login
              </Link>
            </div>
          )}
        </section>

        <section className={styles.features}>
          <div>
            <div className={styles.featureGrid}>
              <div className={styles.featureCard}>
                <h3>🎵 Music Streaming</h3>
                <p>Discover and stream millions of songs from your favorite artists</p>
                <Link href="/music" className={styles.featureLink}>Browse Music</Link>
              </div>

              <div className={styles.featureCard}>
                <h3>📚 Interactive Learning</h3>
                <p>Learn music theory, instruments, and production with interactive lessons</p>
                <Link href="/learning" className={styles.featureLink}>Start Learning</Link>
              </div>

              <div className={styles.featureCard}>
                <h3>🎼 Tune Composer</h3>
                <p>Create, edit, and collaborate on music compositions</p>
                <Link href="/library" className={styles.featureLink}>My Library</Link>
              </div>

              <div className={styles.featureCard}>
                <h3>🤖 AI Assistant</h3>
                <p>Get intelligent music recommendations and discover new artists</p>
                <Link href="/ai-assistant" className={styles.featureLink}>Try AI Assistant</Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.musicShowcase}>
          <div className={styles.musicContent}>
            <div className={styles.musicInfo}>
              <h2>🎵 Enhanced Music Experience</h2>
              <p className={styles.musicDescription}>
                Discover our newly enhanced music streaming platform with advanced features
                designed for the modern music lover.
              </p>

              <div className={styles.musicFeatures}>
                <div className={styles.musicFeature}>
                  <span className={styles.featureIcon}>🎶</span>
                  <div>
                    <h4>12+ Diverse Songs</h4>
                    <p>Curated collection across 7 genres including Pop, Rock, Hip Hop, Jazz, Classical, and more</p>
                  </div>
                </div>

                <div className={styles.musicFeature}>
                  <span className={styles.featureIcon}>🔍</span>
                  <div>
                    <h4>Smart Search & Filter</h4>
                    <p>Find songs by title, artist, or filter by genre with real-time results</p>
                  </div>
                </div>

                <div className={styles.musicFeature}>
                  <span className={styles.featureIcon}>🎛️</span>
                  <div>
                    <h4>Advanced Player Controls</h4>
                    <p>Volume control, shuffle, repeat modes, and interactive progress bar with seeking</p>
                  </div>
                </div>

                <div className={styles.musicFeature}>
                  <span className={styles.featureIcon}>⌨️</span>
                  <div>
                    <h4>Keyboard Shortcuts</h4>
                    <p>Power user controls - Space for play/pause, arrows for navigation, and more</p>
                  </div>
                </div>
              </div>

              <div className={styles.musicActions}>
                <Link href="/music" className={styles.primaryButton}>
                  🎵 Explore Music Collection
                </Link>
                <Link href="/music" className={styles.secondaryButton}>
                  🎵 Browse Music
                </Link>
              </div>
            </div>

            <div className={styles.musicPreview}>
              <div className={styles.previewCard}>
                <h3>Featured This Week</h3>
                <div className={styles.previewTracks}>
                  <div className={styles.previewTrack}>
                    <span className={styles.trackIcon}>🎸</span>
                    <div>
                      <p className={styles.trackTitle}>Bohemian Rhapsody</p>
                      <p className={styles.trackArtist}>Queen</p>
                    </div>
                  </div>
                  <div className={styles.previewTrack}>
                    <span className={styles.trackIcon}>🎤</span>
                    <div>
                      <p className={styles.trackTitle}>Blinding Lights</p>
                      <p className={styles.trackArtist}>The Weeknd</p>
                    </div>
                  </div>
                  <div className={styles.previewTrack}>
                    <span className={styles.trackIcon}>🎹</span>
                    <div>
                      <p className={styles.trackTitle}>Moonlight Sonata</p>
                      <p className={styles.trackArtist}>Beethoven</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.quickActions}>
          <h2>Quick Actions</h2>
          <div className={styles.actionButtons}>
            <Link href="/music" className={styles.primaryButton}>
              🎵 Browse Music
            </Link>
            <Link href="/ai-assistant" className={styles.secondaryButton}>
              🤖 AI Assistant
            </Link>
            <Link href="/learning" className={styles.secondaryButton}>
              📖 Learning Modules
            </Link>
            <Link href="/library" className={styles.secondaryButton}>
              📁 My Library
            </Link>
          </div>
        </section>

        <section className={styles.status}>
          <div className={styles.statusCard}>
            <h3>✅ System Status</h3>
            <p>Web App: Running on port 3001</p>
            <p>API: Running on port 5000</p>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2025 NLC ECHO. All rights reserved.</p>
      </footer>
    </div>
  )
}