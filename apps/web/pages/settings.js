import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import styles from '../styles/Settings.module.css'

export default function Settings() {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      newMusic: true,
      recommendations: true,
      achievements: false
    },
    playback: {
      autoplay: true,
      crossfade: false,
      volumeNormalization: true,
      highQuality: true
    },
    privacy: {
      profileVisibility: 'public',
      showListeningActivity: true,
      allowRecommendations: true
    },
    appearance: {
      theme: 'dark',
      language: 'en',
      timezone: 'UTC+5:30'
    }
  })

  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }))
  }

  const handleSaveSettings = () => {
    // Here you would typically save to backend
    alert('Settings saved successfully!')
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Settings - Music Streaming Learning Studio</title>
        <meta name="description" content="Customize your music streaming experience" />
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
            <Link href="/profile" className={styles.navLink}>Profile</Link>
            <Link href="/settings" className={`${styles.navLink} ${styles.active}`}>Settings</Link>
          </div>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.settingsHeader}>
          <h1>Settings</h1>
          <p>Customize your music streaming experience</p>
        </section>

        <div className={styles.settingsContainer}>
          <section className={styles.settingsSection}>
            <h2>🔔 Notifications</h2>
            <div className={styles.settingGroup}>
              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.email}
                    onChange={(e) => handleSettingChange('notifications', 'email', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Email Notifications</h3>
                  <p>Receive notifications via email</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.push}
                    onChange={(e) => handleSettingChange('notifications', 'push', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Push Notifications</h3>
                  <p>Receive push notifications in your browser</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.notifications.newMusic}
                    onChange={(e) => handleSettingChange('notifications', 'newMusic', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>New Music Alerts</h3>
                  <p>Get notified about new releases from your favorite artists</p>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.settingsSection}>
            <h2>🎵 Playback</h2>
            <div className={styles.settingGroup}>
              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.playback.autoplay}
                    onChange={(e) => handleSettingChange('playback', 'autoplay', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Autoplay</h3>
                  <p>Automatically play similar songs when your music ends</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.playback.crossfade}
                    onChange={(e) => handleSettingChange('playback', 'crossfade', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Crossfade</h3>
                  <p>Enable smooth transitions between tracks</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.playback.volumeNormalization}
                    onChange={(e) => handleSettingChange('playback', 'volumeNormalization', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Volume Normalization</h3>
                  <p>Automatically adjust volume levels across tracks</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.playback.highQuality}
                    onChange={(e) => handleSettingChange('playback', 'highQuality', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>High Quality Audio</h3>
                  <p>Stream music in the highest quality available</p>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.settingsSection}>
            <h2>🔒 Privacy</h2>
            <div className={styles.settingGroup}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h3>Profile Visibility</h3>
                  <p>Control who can see your profile and activity</p>
                </div>
                <select 
                  value={settings.privacy.profileVisibility}
                  onChange={(e) => handleSettingChange('privacy', 'profileVisibility', e.target.value)}
                  className={styles.select}
                >
                  <option value="public">Public</option>
                  <option value="friends">Friends Only</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.privacy.showListeningActivity}
                    onChange={(e) => handleSettingChange('privacy', 'showListeningActivity', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Show Listening Activity</h3>
                  <p>Let others see what you're currently listening to</p>
                </div>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={settings.privacy.allowRecommendations}
                    onChange={(e) => handleSettingChange('privacy', 'allowRecommendations', e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
                <div className={styles.settingInfo}>
                  <h3>Personalized Recommendations</h3>
                  <p>Allow us to use your listening history for better recommendations</p>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.settingsSection}>
            <h2>🎨 Appearance</h2>
            <div className={styles.settingGroup}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h3>Theme</h3>
                  <p>Choose your preferred color theme</p>
                </div>
                <select 
                  value={settings.appearance.theme}
                  onChange={(e) => handleSettingChange('appearance', 'theme', e.target.value)}
                  className={styles.select}
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="auto">Auto</option>
                </select>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h3>Language</h3>
                  <p>Select your preferred language</p>
                </div>
                <select 
                  value={settings.appearance.language}
                  onChange={(e) => handleSettingChange('appearance', 'language', e.target.value)}
                  className={styles.select}
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                </select>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h3>Timezone</h3>
                  <p>Set your local timezone</p>
                </div>
                <select 
                  value={settings.appearance.timezone}
                  onChange={(e) => handleSettingChange('appearance', 'timezone', e.target.value)}
                  className={styles.select}
                >
                  <option value="UTC+5:30">Asia/Calcutta (UTC+5:30)</option>
                  <option value="UTC-8">Pacific Time (UTC-8)</option>
                  <option value="UTC-5">Eastern Time (UTC-5)</option>
                  <option value="UTC+0">GMT (UTC+0)</option>
                </select>
              </div>
            </div>
          </section>

          <section className={styles.settingsSection}>
            <h2>⚠️ Danger Zone</h2>
            <div className={styles.settingGroup}>
              <div className={styles.dangerItem}>
                <div className={styles.settingInfo}>
                  <h3>Reset All Settings</h3>
                  <p>Reset all settings to default values</p>
                </div>
                <button className={styles.dangerButton}>Reset Settings</button>
              </div>

              <div className={styles.dangerItem}>
                <div className={styles.settingInfo}>
                  <h3>Delete Account</h3>
                  <p>Permanently delete your account and all data</p>
                </div>
                <button className={`${styles.dangerButton} ${styles.deleteButton}`}>Delete Account</button>
              </div>
            </div>
          </section>
        </div>

        <div className={styles.saveSection}>
          <button className={styles.saveButton} onClick={handleSaveSettings}>
            💾 Save All Settings
          </button>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
      </footer>
    </div>
  )
}