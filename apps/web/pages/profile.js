import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import styles from '../styles/Profile.module.css'

// Dynamically import 3D components with performance optimization
const Background3D = dynamic(() => import('../components/3d/Background3D'), { ssr: false })
const CardGrid3D = dynamic(() => import('../components/3d/Card3D').then(mod => ({ default: mod.CardGrid3D })), { ssr: false })
const PerformanceOptimized3D = dynamic(() => import('../components/3d/PerformanceOptimized3D'), { ssr: false })
const PerformanceControls = dynamic(() => import('../components/3d/PerformanceControls'), { ssr: false })

export default function Profile() {
   const [activeTab, setActiveTab] = useState('overview')
   const [isEditing, setIsEditing] = useState(false)
   const [isAuthenticated, setIsAuthenticated] = useState(false)
   const [user, setUser] = useState(null)
   const [loading, setLoading] = useState(true)
   const [performanceSettings, setPerformanceSettings] = useState({
     particleCount: 500,
     geometryDetail: 24,
     enableAnimations: true,
     enableParticles: true,
     maxFPS: 60
   })
   const [userProfile, setUserProfile] = useState({
     name: 'Alex Johnson',
     username: 'alexmusic',
     email: 'alex@example.com',
     bio: 'Passionate musician and music producer. Love creating and discovering new sounds!',
     location: 'New York, USA',
     joinDate: 'January 2024',
     favoriteGenres: ['Rock', 'Jazz', 'Electronic'],
     instruments: ['Guitar', 'Piano', 'Drums'],
     profileImage: '👤'
   })
   const router = useRouter()

   const [stats] = useState({
     totalTracks: 247,
     playlistsCreated: 12,
     hoursListened: 156,
     achievements: 8
   })

   const [recentActivity] = useState([
     { id: 1, action: 'Liked "Bohemian Rhapsody"', time: '2 hours ago' },
     { id: 2, action: 'Created playlist "Workout Mix"', time: '1 day ago' },
     { id: 3, action: 'Completed lesson "Chord Progressions"', time: '3 days ago' },
     { id: 4, action: 'Added 5 tracks to library', time: '1 week ago' },
   ])

   // Check authentication status - must be before any conditional returns
   useEffect(() => {
     const authStatus = localStorage.getItem('isAuthenticated')
     const userData = localStorage.getItem('user')

     if (authStatus === 'true' && userData) {
       setIsAuthenticated(true)
       setUser(JSON.parse(userData))
     } else {
       router.push('/login')
       return
     }

     setLoading(false)
   }, [router])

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
           <p>Loading your profile...</p>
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
           <p>Please log in to access your profile.</p>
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


  const handleSaveProfile = () => {
    setIsEditing(false)
    // Here you would typically save to backend
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Profile - Music Streaming Learning Studio</title>
        <meta name="description" content="Your music profile and activity" />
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
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
          }}>
            Learning
          </Link>
          <Link href="/profile" style={{
            color: '#00d4ff',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
          }}>
            Profile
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

      {/* Performance Controls */}
      <PerformanceControls onSettingsChange={setPerformanceSettings} />

      {/* 3D Background Environment */}
      <PerformanceOptimized3D
        fallback={
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
            zIndex: -1
          }} />
        }
      >
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -1,
          opacity: 0.4,
          pointerEvents: 'none'
        }}>
          <Background3D
            variant="profile"
            performanceSettings={performanceSettings}
          />
        </div>
      </PerformanceOptimized3D>

      <main className={styles.main}>
        <section className={styles.profileHeader}>
          <div className={styles.profileImage}>
            <span className={styles.avatar}>{userProfile.profileImage}</span>
          </div>
          <div className={styles.profileInfo}>
            <div className={styles.profileActions}>
              <h1>{userProfile.name}</h1>
              <button 
                className={styles.editButton}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? '❌ Cancel' : '✏️ Edit Profile'}
              </button>
            </div>
            <p className={styles.username}>@{userProfile.username}</p>
            <p className={styles.bio}>{userProfile.bio}</p>
            <div className={styles.profileMeta}>
              <span>📍 {userProfile.location}</span>
              <span>📅 Joined {userProfile.joinDate}</span>
            </div>
          </div>
        </section>

        <section className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'overview' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'activity' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            Activity
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'preferences' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('preferences')}
          >
            Preferences
          </button>
        </section>

        <section className={styles.content}>
          {activeTab === 'overview' && (
            <div className={styles.overviewTab}>
              {/* 3D Stats Cards */}
              <PerformanceOptimized3D
                fallback={
                  <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                      <h3>{stats.totalTracks}</h3>
                      <p>Tracks in Library</p>
                    </div>
                    <div className={styles.statCard}>
                      <h3>{stats.playlistsCreated}</h3>
                      <p>Playlists Created</p>
                    </div>
                    <div className={styles.statCard}>
                      <h3>{stats.hoursListened}h</h3>
                      <p>Hours Listened</p>
                    </div>
                    <div className={styles.statCard}>
                      <h3>{stats.achievements}</h3>
                      <p>Achievements</p>
                    </div>
                  </div>
                }
              >
                <div style={{
                  height: '400px',
                  position: 'relative',
                  marginBottom: '2rem'
                }}>
                  <CardGrid3D
                    cards={[
                      {
                        title: 'Tracks',
                        content: `${stats.totalTracks} songs`,
                        icon: '🎵',
                        color: '#ff6b6b'
                      },
                      {
                        title: 'Playlists',
                        content: `${stats.playlistsCreated} created`,
                        icon: '📋',
                        color: '#4ecdc4'
                      },
                      {
                        title: 'Listening Time',
                        content: `${stats.hoursListened}h total`,
                        icon: '⏰',
                        color: '#45b7d1'
                      },
                      {
                        title: 'Achievements',
                        content: `${stats.achievements} unlocked`,
                        icon: '🏆',
                        color: '#ffd93d'
                      }
                    ]}
                    variant="wave"
                  />
                </div>
              </PerformanceOptimized3D>

              {/* Fallback 2D stats for mobile/compatibility */}
              <div className={styles.statsGrid} style={{ display: 'none' }}>
                <div className={styles.statCard}>
                  <h3>{stats.totalTracks}</h3>
                  <p>Tracks in Library</p>
                </div>
                <div className={styles.statCard}>
                  <h3>{stats.playlistsCreated}</h3>
                  <p>Playlists Created</p>
                </div>
                <div className={styles.statCard}>
                  <h3>{stats.hoursListened}h</h3>
                  <p>Hours Listened</p>
                </div>
                <div className={styles.statCard}>
                  <h3>{stats.achievements}</h3>
                  <p>Achievements</p>
                </div>
              </div>

              <div className={styles.musicPreferences}>
                <div className={styles.preferenceSection}>
                  <h3>Favorite Genres</h3>
                  <div className={styles.genreTags}>
                    {userProfile.favoriteGenres.map((genre, index) => (
                      <span key={index} className={styles.genreTag}>{genre}</span>
                    ))}
                  </div>
                </div>
                
                <div className={styles.preferenceSection}>
                  <h3>Instruments</h3>
                  <div className={styles.instrumentTags}>
                    {userProfile.instruments.map((instrument, index) => (
                      <span key={index} className={styles.instrumentTag}>{instrument}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className={styles.activityTab}>
              <h2>Recent Activity</h2>
              <div className={styles.activityList}>
                {recentActivity.map((activity) => (
                  <div key={activity.id} className={styles.activityItem}>
                    <div className={styles.activityIcon}>🎵</div>
                    <div className={styles.activityContent}>
                      <p>{activity.action}</p>
                      <span className={styles.activityTime}>{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className={styles.preferencesTab}>
              <div className={styles.preferenceGroup}>
                <h3>Account Information</h3>
                <div className={styles.formGroup}>
                  <label>Name</label>
                  <input 
                    type="text" 
                    value={userProfile.name}
                    onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Username</label>
                  <input 
                    type="text" 
                    value={userProfile.username}
                    onChange={(e) => setUserProfile({...userProfile, username: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input 
                    type="email" 
                    value={userProfile.email}
                    onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Bio</label>
                  <textarea 
                    value={userProfile.bio}
                    onChange={(e) => setUserProfile({...userProfile, bio: e.target.value})}
                    disabled={!isEditing}
                    rows={3}
                  />
                </div>
              </div>

              {isEditing && (
                <div className={styles.formActions}>
                  <button className={styles.saveButton} onClick={handleSaveProfile}>
                    💾 Save Changes
                  </button>
                </div>
              )}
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