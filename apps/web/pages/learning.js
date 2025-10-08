import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import styles from '../styles/Learning.module.css'

export default function Learning() {
  const [activeCategory, setActiveCategory] = useState('theory')
  const [selectedLesson, setSelectedLesson] = useState(null)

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
        <title>Learning - Music Streaming Learning Studio</title>
        <meta name="description" content="Interactive music lessons and tutorials" />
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
            <Link href="/library" className={styles.navLink}>Library</Link>
            <Link href="/learning" className={`${styles.navLink} ${styles.active}`}>Learning</Link>
            <Link href="/ai-assistant" className={styles.navLink}>AI Assistant</Link>
            <Link href="/profile" className={styles.navLink}>Profile</Link>
            <Link href="/settings" className={styles.navLink}>Settings</Link>
          </div>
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
                    <span className={`${styles.difficulty} ${styles[lesson.difficulty.toLowerCase()]}`}>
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
          <h2>Interactive Tools</h2>
          <div className={styles.toolsGrid}>
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎹</div>
              <h3>Virtual Piano</h3>
              <p>Practice scales and chords</p>
              <button className={styles.toolButton}>Open Tool</button>
            </div>
            
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎸</div>
              <h3>Guitar Simulator</h3>
              <p>Learn guitar tabs and techniques</p>
              <button className={styles.toolButton}>Open Tool</button>
            </div>
            
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🥁</div>
              <h3>Rhythm Trainer</h3>
              <p>Improve your timing and rhythm</p>
              <button className={styles.toolButton}>Open Tool</button>
            </div>
            
            <div className={styles.toolCard}>
              <div className={styles.toolIcon}>🎛️</div>
              <h3>Mixing Console</h3>
              <p>Learn audio mixing techniques</p>
              <button className={styles.toolButton}>Open Tool</button>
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