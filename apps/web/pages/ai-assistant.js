import Head from 'next/head'
import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/AIAssistant.module.css'

export default function AIAssistant() {
   const [activeTab, setActiveTab] = useState('chat')
   const [isAuthenticated, setIsAuthenticated] = useState(false)
   const [user, setUser] = useState(null)
   const [loading, setLoading] = useState(true)
   const [messages, setMessages] = useState([
     { id: 1, type: 'bot', text: 'Hello! I\'m your AI music assistant. I can help you discover music, create playlists, analyze songs, and much more! What would you like to do?' }
   ])
   const [inputMessage, setInputMessage] = useState('')
   const [isTyping, setIsTyping] = useState(false)
   const [mood, setMood] = useState('')
   const [musicPreferences, setMusicPreferences] = useState({
     genres: ['Pop', 'Rock', 'Jazz'],
     artists: ['Ed Sheeran', 'Queen', 'Michael Jackson'],
     eras: ['2010s', '2020s']
   })
   const messagesEndRef = useRef(null)
   const router = useRouter()

   const scrollToBottom = () => {
     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
   }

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

   // Auto-scroll effect - must be after authentication check
   useEffect(() => {
     scrollToBottom()
   }, [messages])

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
           <p>Loading AI assistant...</p>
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
           <p>Please log in to access the AI assistant.</p>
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


  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputMessage.trim()) return

    const newMessage = { id: messages.length + 1, type: 'user', text: inputMessage }
    setMessages(prev => [...prev, newMessage])
    const currentInput = inputMessage
    setInputMessage('')
    setIsTyping(true)

    try {
      // Call the OpenAI API
      const response = await fetch('/api/openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentInput,
          context: 'Music streaming and learning assistant'
        }),
      })

      const data = await response.json()

      setMessages(prev => [...prev, {
        id: messages.length + 2,
        type: 'bot',
        text: data.response
      }])
    } catch (error) {
      console.error('Error calling OpenAI API:', error)
      // Fallback to mock response
      const fallbackResponse = generateFallbackResponse(currentInput)
      setMessages(prev => [...prev, {
        id: messages.length + 2,
        type: 'bot',
        text: fallbackResponse
      }])
    } finally {
      setIsTyping(false)
    }
  }

  const generateAIResponse = (userInput) => {
    const input = userInput.toLowerCase()
    
    if (input.includes('recommend') || input.includes('suggest')) {
      return "Based on your preferences, I'd recommend: 'Bohemian Rhapsody' by Queen, 'Shape of You' by Ed Sheeran, and 'Billie Jean' by Michael Jackson. These match your love for Pop and Rock music!"
    }
    if (input.includes('playlist') || input.includes('create')) {
      return "I'll create a custom playlist for you! 🎵 'AI Curated Mix' with 15 tracks featuring your favorite genres: Pop, Rock, and Jazz. The playlist is ready in your library!"
    }
    if (input.includes('mood') || input.includes('feeling')) {
      return "I can create mood-based playlists! Tell me how you're feeling (happy, sad, energetic, relaxed) and I'll curate the perfect soundtrack for you."
    }
    if (input.includes('analyze') || input.includes('song')) {
      return "I can analyze any song for you! Just share the title and artist, and I'll provide insights about tempo, mood, genre, and similar recommendations."
    }
    if (input.includes('genre') || input.includes('discover')) {
      return "Looking to discover new music? I recommend exploring Indie Pop, Alternative Rock, or Neo-Soul. I can create a discovery playlist with emerging artists!"
    }
    return "I'm here to help with music recommendations, playlist creation, song analysis, and music discovery! What specific type of music assistance would you like?"
  }

  const generateMoodPlaylist = () => {
    if (!mood) return
    
    const moodPlaylists = {
      happy: ['Happy - Pharrell Williams', 'Can\'t Stop The Feeling - Justin Timberlake', 'Uptown Funk - Mark Ronson ft. Bruno Mars'],
      sad: ['Someone Like You - Adele', 'When I Was Your Man - Bruno Mars', 'All Too Well - Taylor Swift'],
      energetic: ['Thunderstruck - AC/DC', 'Eye of the Tiger - Survivor', 'Don\'t Stop Believin\' - Journey'],
      relaxed: ['Weightless - Marconi Union', 'Clair de Lune - Claude Debussy', 'River Flows In You - Yiruma']
    }
    
    const playlist = moodPlaylists[mood.toLowerCase()] || moodPlaylists.happy
    return `🎵 Created "${mood.charAt(0).toUpperCase() + mood.slice(1)} Vibes" playlist with ${playlist.length} tracks!`
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>AI Assistant - Music Streaming Learning Studio</title>
        <meta name="description" content="AI-powered music assistant for recommendations and discovery" />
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
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            transition: 'background 0.3s'
          }}>
            Profile
          </Link>
          <Link href="/ai-assistant" style={{
            color: '#00d4ff',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
          }}>
            AI Assistant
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
        <section className={styles.aiHeader}>
          <h1>🤖 AI Music Assistant</h1>
          <p>Your intelligent companion for music discovery and recommendations</p>
        </section>

        <section className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'chat' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            💬 AI Chat
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'mood' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('mood')}
          >
            🎭 Mood Player
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'analysis' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('analysis')}
          >
            📊 Music Analysis
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'generator' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('generator')}
          >
            ⚡ Smart Generator
          </button>
        </section>

        <section className={styles.content}>
          {activeTab === 'chat' && (
            <div className={styles.chatTab}>
              <div className={styles.chatContainer}>
                <div className={styles.messages}>
                  {messages.map((message) => (
                    <div key={message.id} className={`${styles.message} ${styles[message.type]}`}>
                      <div className={styles.messageContent}>
                        {message.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className={`${styles.message} ${styles.bot}`}>
                      <div className={styles.typingIndicator}>
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                <form onSubmit={handleSendMessage} className={styles.chatInput}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask me anything about music..."
                    className={styles.input}
                  />
                  <button type="submit" className={styles.sendButton}>
                    🚀 Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'mood' && (
            <div className={styles.moodTab}>
              <div className={styles.moodSelector}>
                <h2>How are you feeling?</h2>
                <div className={styles.moodButtons}>
                  {['Happy', 'Sad', 'Energetic', 'Relaxed', 'Romantic', 'Focused'].map((moodOption) => (
                    <button
                      key={moodOption}
                      className={`${styles.moodButton} ${mood === moodOption.toLowerCase() ? styles.activeMood : ''}`}
                      onClick={() => setMood(moodOption.toLowerCase())}
                    >
                      {moodOption}
                    </button>
                  ))}
                </div>
                
                {mood && (
                  <div className={styles.moodResult}>
                    <h3>{generateMoodPlaylist()}</h3>
                    <div className={styles.moodActions}>
                      <button className={styles.playMoodButton}>▶️ Play Playlist</button>
                      <button className={styles.saveMoodButton}>💾 Save to Library</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className={styles.analysisTab}>
              <div className={styles.analysisTools}>
                <div className={styles.analysisCard}>
                  <h3>🎵 Song Analysis</h3>
                  <p>Upload or search for a song to get AI-powered insights</p>
                  <button className={styles.analyzeButton}>Analyze Song</button>
                </div>
                
                <div className={styles.analysisCard}>
                  <h3>📈 Genre Detection</h3>
                  <p>Identify genres, tempo, and mood from any track</p>
                  <button className={styles.analyzeButton}>Detect Genre</button>
                </div>
                
                <div className={styles.analysisCard}>
                  <h3>🎯 Similar Songs</h3>
                  <p>Find songs similar to your favorites</p>
                  <button className={styles.analyzeButton}>Find Similar</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'generator' && (
            <div className={styles.generatorTab}>
              <div className={styles.generatorTools}>
                <div className={styles.generatorCard}>
                  <h3>🎵 Smart Playlist Generator</h3>
                  <p>Create playlists based on your preferences and listening history</p>
                  <div className={styles.generatorOptions}>
                    <select className={styles.select}>
                      <option>Based on Recent Listening</option>
                      <option>Discovery Mix</option>
                      <option>Deep Cuts Only</option>
                      <option>Artist Focus</option>
                    </select>
                    <button className={styles.generateButton}>Generate Playlist</button>
                  </div>
                </div>
                
                <div className={styles.generatorCard}>
                  <h3>🎭 Mood-Based Generator</h3>
                  <p>Generate music that matches specific moods or activities</p>
                  <div className={styles.generatorOptions}>
                    <select className={styles.select}>
                      <option>Workout Energy</option>
                      <option>Study Focus</option>
                      <option>Party Vibes</option>
                      <option>Chill Evening</option>
                    </select>
                    <button className={styles.generateButton}>Generate Mix</button>
                  </div>
                </div>
                
                <div className={styles.generatorCard}>
                  <h3>⏰ Time-Based Generator</h3>
                  <p>Create playlists for different times of day or activities</p>
                  <div className={styles.generatorOptions}>
                    <select className={styles.select}>
                      <option>Morning Motivation</option>
                      <option>Afternoon Groove</option>
                      <option>Evening Wind Down</option>
                      <option>Late Night Vibes</option>
                    </select>
                    <button className={styles.generateButton}>Generate Schedule</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className={styles.aiFeatures}>
          <h2>AI-Powered Features</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🎵</div>
              <h3>Music Recommendations</h3>
              <p>Get personalized song suggestions based on your taste</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>📊</div>
              <h3>Song Analysis</h3>
              <p>Deep insights into tempo, mood, and musical structure</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🎭</div>
              <h3>Mood Detection</h3>
              <p>AI identifies emotions and creates matching playlists</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>⚡</div>
              <h3>Smart Generation</h3>
              <p>Automated playlist creation for any occasion</p>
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