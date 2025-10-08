import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Home() {
  return (
    <div className={styles.container}>
      <Head>
        <title>Music Streaming Learning Studio</title>
        <meta name="description" content="A next-gen music platform combining streaming, interactive learning, and collaborative composition" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <h1>🎵 Music Studio</h1>
          </div>
          <div className={styles.navLinks}>
            <Link href="/" className={styles.navLink}>Home</Link>
            <Link href="/search" className={styles.navLink}>Search</Link>
            <Link href="/library" className={styles.navLink}>Library</Link>
            <Link href="/learning" className={styles.navLink}>Learning</Link>
            <Link href="/ai-assistant" className={styles.navLink}>AI Assistant</Link>
            <Link href="/profile" className={styles.navLink}>Profile</Link>
            <Link href="/settings" className={styles.navLink}>Settings</Link>
          </div>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1>Welcome to Music Streaming Learning Studio</h1>
          <p className={styles.subtitle}>
            A next-gen music platform combining streaming, interactive learning, and collaborative composition
          </p>
        </section>

        <section className={styles.features}>
          <div className={styles.featureGrid}>
            <div className={styles.featureCard}>
              <h3>🎵 Music Streaming</h3>
              <p>Discover and stream millions of songs from your favorite artists</p>
              <Link href="/search" className={styles.featureLink}>Browse Music</Link>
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
        </section>

        <section className={styles.quickActions}>
          <h2>Quick Actions</h2>
          <div className={styles.actionButtons}>
            <Link href="/search" className={styles.primaryButton}>
              🔍 Search Music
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
        <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
      </footer>
    </div>
  )
}