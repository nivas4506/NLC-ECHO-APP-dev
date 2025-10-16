import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Learning.module.css'

export default function Learning() {
   const [activeCategory, setActiveCategory] = useState('theory')
   const [selectedLesson, setSelectedLesson] = useState(null)
   const [isAuthenticated, setIsAuthenticated] = useState(false)
   const [user, setUser] = useState(null)
   const [loading, setLoading] = useState(true)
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

     setLoading(false)
   }, [])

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
           <p>Loading learning content...</p>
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
           <p>Please log in to access learning content.</p>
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

  const categories = [
    { id: 'theory', name: 'Music Theory', icon: '🎼' },
    { id: 'instruments', name: 'Instruments', icon: '🎸' },
    { id: 'production', name: 'Production', icon: '🎛️' },
    { id: 'composition', name: 'Composition', icon: '✍️' },
  ]

  const lessons = {
    theory: [
      { id: 1, title: 'Understanding Scales', duration: '15 min', difficulty: 'Beginner', completed: true },
      { id: 2, title: 'Chord Progressions', duration: '20 min', difficulty: 'Beginner', completed: true },
      { id: 3, title: 'Harmony Basics', duration: '25 min', difficulty: 'Intermediate', completed: false },
      { id: 4, title: 'Advanced Harmony', duration: '30 min', difficulty: 'Advanced', completed: false },
    ],
    instruments: [
      { id: 5, title: 'Guitar Fundamentals', duration: '18 min', difficulty: 'Beginner', completed: false },
      { id: 6, title: 'Piano Basics', duration: '22 min', difficulty: 'Beginner', completed: false },
      { id: 7, title: 'Drum Patterns', duration: '16 min', difficulty: 'Intermediate', completed: false },
      { id: 8, title: 'Vocal Techniques', duration: '28 min', difficulty: 'Intermediate', completed: false },
    ],
    production: [
      { id: 9, title: 'DAW Basics', duration: '20 min', difficulty: 'Beginner', completed: false },
      { id: 10, title: 'Mixing Fundamentals', duration: '35 min', difficulty: 'Intermediate', completed: false },
      { id: 11, title: 'Mastering Techniques', duration: '40 min', difficulty: 'Advanced', completed: false },
      { id: 12, title: 'Audio Effects', duration: '25 min', difficulty: 'Intermediate', completed: false },
    ],
    composition: [
      { id: 13, title: 'Song Structure', duration: '18 min', difficulty: 'Beginner', completed: false },
      { id: 14, title: 'Melody Writing', duration: '30 min', difficulty: 'Intermediate', completed: false },
      { id: 15, title: 'Arrangement Skills', duration: '35 min', difficulty: 'Advanced', completed: false },
      { id: 16, title: 'Lyrics and Storytelling', duration: '22 min', difficulty: 'Intermediate', completed: false },
    ],
  }

  const currentLessons = lessons[activeCategory] || []

  return (
    <div className={styles.container}>
      <Head>
        <title>Learning - NLC ECHO</title>
        <meta name="description" content="Interactive music lessons and tutorials" />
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
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
          }}>
            Library
          </Link>
          <Link href="/learning" style={{
            color: '#00d4ff',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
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
        <section className={styles.learningHeader}>
          <h1>Interactive Learning</h1>
          <p>Master music theory, instruments, and production skills</p>
        </section>

        <section className={styles.categories}>
          <div className={styles.categoryTabs}>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`${styles.categoryTab} ${activeCategory === category.id ? styles.activeCategory : ''}`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <span className={styles.categoryIcon}>{category.icon}</span>
                  <span className={styles.categoryName}>{category.name}</span>
                </button>
              ))}
            </div>
          </section>

        <section className={styles.lessonsSection}>
          <div className={styles.lessonsHeader}>
            <h2>{categories.find(cat => cat.id === activeCategory)?.name} Lessons</h2>
            <div className={styles.progress}>
              <span>Progress: {currentLessons.filter(lesson => lesson.completed).length}/{currentLessons.length}</span>
            </div>
          </div>

          <div className={styles.lessonsList}>
            {currentLessons.map((lesson) => (
              <div
                key={lesson.id}
                className={`${styles.lessonCard} ${lesson.completed ? styles.completed : ''}`}
                onClick={() => setSelectedLesson(lesson)}
              >
                <div className={styles.lessonIcon}>
                  {lesson.completed ? '✅' : '📚'}
                </div>
                <div className={styles.lessonContent}>
                  <h3>{lesson.title}</h3>
                  <div className={styles.lessonMeta}>
                    <span className={`${styles.difficulty} ${styles[lesson.difficulty.toLowerCase()] || ''}`}>
                      {lesson.difficulty}
                    </span>
                    <span className={styles.duration}>⏱️ {lesson.duration}</span>
                  </div>
                </div>
                <div className={styles.lessonAction}>
                  <button className={styles.startButton}>
                    {lesson.completed ? 'Review' : 'Start'}
                  </button>
                </div>
              </div>
            ))}
          </div>
      </section>

        <section className={styles.interactiveTools}>
          <h2>Interactive Learning Tools</h2>
          <div className={styles.toolsGrid}>
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎹</div>
              <h3>Virtual Piano</h3>
              <p>Practice scales and chords</p>
              <Link href="/piano-simulator" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎸</div>
              <h3>Guitar Simulator</h3>
              <p>Learn guitar tabs and techniques</p>
              <Link href="/guitar-simulator" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🥁</div>
              <h3>Drum Simulator</h3>
              <p>Improve your timing and rhythm</p>
              <Link href="/drum-simulator" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎛️</div>
              <h3>Mixing Console</h3>
              <p>Learn audio mixing techniques</p>
              <Link href="/mixing-console" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎼</div>
              <h3>Music Theory</h3>
              <p>Master music theory fundamentals</p>
              <Link href="/music-theory-page" className={styles.toolButton}>
                Start Learning
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎛️</div>
              <h3>Synthesizer</h3>
              <p>Create electronic sounds and sequences</p>
              <Link href="/synthesizer" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>

            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎸</div>
              <h3>Bass Guitar</h3>
              <p>Learn bass lines and grooves</p>
              <Link href="/bass-guitar" className={styles.toolButton}>
                Launch Simulator
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.achievements}>
          <h2>Achievements</h2>
          <div className={styles.achievementGrid}>
            <div className={`${styles.achievementCard} ${styles.unlocked}`}>
              <div className={styles.achievementIcon}>🏆</div>
              <h3>First Steps</h3>
              <p>Complete your first lesson</p>
            </div>
            
            <div className={`${styles.achievementCard} ${styles.locked}`}>
              <div className={styles.achievementIcon}>🔒</div>
              <h3>Music Theory Novice</h3>
              <p>Complete 5 theory lessons</p>
            </div>
            
            <div className={`${styles.achievementCard} ${styles.locked}`}>
              <div className={styles.achievementIcon}>🔒</div>
              <h3>Instrumentalist</h3>
              <p>Master one instrument</p>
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