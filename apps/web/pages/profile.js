import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import styles from '../styles/Profile.module.css'

export default function Profile() {
  const [activeTab, setActiveTab] = useState('overview')
  const [isEditing, setIsEditing] = useState(false)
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
            <Link href="/learning" className={styles.navLink}>Learning</Link>
            <Link href="/ai-assistant" className={styles.navLink}>AI Assistant</Link>
            <Link href="/profile" className={`${styles.navLink} ${styles.active}`}>Profile</Link>
            <Link href="/settings" className={styles.navLink}>Settings</Link>
          </div>
        </nav>
      </header>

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