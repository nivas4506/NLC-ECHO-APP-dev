import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Library.module.css'

export default function Music() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [playingVideoId, setPlayingVideoId] = useState(null)
  const [playlist, setPlaylist] = useState([])
  const [featuredVideos, setFeaturedVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentCategory, setCurrentCategory] = useState('popular')
  const [recommendations, setRecommendations] = useState([])
  const [trendingCharts, setTrendingCharts] = useState([])
  const router = useRouter()

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated')
    const userData = localStorage.getItem('user')
    if (authStatus === 'true' && userData) {
      setIsAuthenticated(true)
      setUser(JSON.parse(userData))
    }

    // Load saved playlist from localStorage
    const savedPlaylist = localStorage.getItem('currentPlaylist')
    if (savedPlaylist) {
      try {
        setPlaylist(JSON.parse(savedPlaylist))
      } catch (error) {
        console.error('Error loading saved playlist:', error)
      }
    }
  }, [])

  // Fetch initial music data from YouTube API
  useEffect(() => {
    fetchMusicDataFromAPI('popular', 'All')
    generateRecommendations()
    generateTrendingCharts()
  }, [])

  // Enhanced search functionality - search as you type
  useEffect(() => {
    if (searchTerm.trim()) {
      const timeoutId = setTimeout(() => {
        searchMusicFromAPI(searchTerm, selectedGenre)
      }, 500) // Debounce search by 500ms

      return () => clearTimeout(timeoutId)
    } else {
      // If search is cleared, go back to category view
      fetchMusicDataFromAPI(currentCategory, selectedGenre)
    }
  }, [searchTerm, selectedGenre])

  // Refetch when category or genre changes (only when not searching)
  useEffect(() => {
    if (!searchTerm.trim() && !loading) {
      fetchMusicDataFromAPI(currentCategory, selectedGenre)
    }
  }, [currentCategory, selectedGenre])

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
    setUser(null)
    router.push('/')
  }

  // Fetch music data from YouTube API (primary method)
  const fetchMusicDataFromAPI = async (category = 'popular', genre = 'All') => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        category,
        maxResults: 20 // Increased for better selection
      })

      if (genre && genre !== 'All') {
        params.append('genre', genre)
      }

      const response = await fetch(`/api/youtube?${params}`)

      if (!response.ok) {
        throw new Error('Failed to fetch music data')
      }

      const data = await response.json()
      console.log('API Response for category:', category, data);
      console.log('Tracks received:', data.tracks?.length || 0);
      if (data.tracks?.[0]) {
        console.log('First track sample:', data.tracks[0]);
      }
      setFeaturedVideos(data.tracks || [])
      setCurrentCategory(category)
    } catch (error) {
      console.error('Error fetching music data from API:', error)
      // Only use fallback if API completely fails
      setFeaturedVideos(getFallbackVideos(category, genre))
    } finally {
      setLoading(false)
    }
  }

  // Search music from YouTube API
  const searchMusicFromAPI = async (searchQuery, genre = 'All') => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        q: searchQuery,
        maxResults: 20,
        type: 'video'
      })

      if (genre && genre !== 'All') {
        params.append('genre', genre)
      }

      const response = await fetch(`/api/youtube?${params}`)

      if (!response.ok) {
        throw new Error('Failed to search music')
      }

      const data = await response.json()
      setFeaturedVideos(data.tracks || [])
    } catch (error) {
      console.error('Error searching music:', error)
      // For search, show empty results rather than fallback
      setFeaturedVideos([])
    } finally {
      setLoading(false)
    }
  }

  // Legacy function for backward compatibility
  const fetchMusicData = fetchMusicDataFromAPI

  // Fallback videos data - accessible throughout the component
  const fallbackCollection = {
    popular: [
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', plays: '1.2B', trending: true },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg', plays: '8.4B', trending: true },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Nirvana - Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: false },
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_9bZkp7q19f0', youtubeId: '9bZkp7q19f0', title: 'Gangsta\'s Paradise', artist: 'Coolio ft. L.V.', duration: '4:04', genre: 'Hip Hop', thumbnail: 'https://img.youtube.com/vi/9bZkp7q19f0/maxresdefault.jpg', plays: '1.5B', trending: false },
      { id: 'yt_YVkUvmDQ3HY', youtubeId: 'YVkUvmDQ3HY', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', duration: '4:30', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/YVkUvmDQ3HY/maxresdefault.jpg', plays: '5.2B', trending: true },
      { id: 'yt_jNQXAC9IVRw', youtubeId: 'jNQXAC9IVRw', title: 'Meant to Be', artist: 'Bebe Rexha & Florida Georgia Line', duration: '2:44', genre: 'Country', thumbnail: 'https://img.youtube.com/vi/jNQXAC9IVRw/maxresdefault.jpg', plays: '1.1B', trending: false }
    ],
    trending: [
      { id: 'yt_pRpeEdMmmQ0', youtubeId: 'pRpeEdMmmQ0', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/pRpeEdMmmQ0/maxresdefault.jpg', plays: '3.8B', trending: true },
      { id: 'yt_ZYb8acA_5nA', youtubeId: 'ZYb8acA_5nA', title: 'Watermelon Sugar', artist: 'Harry Styles', duration: '2:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/ZYb8acA_5nA/maxresdefault.jpg', plays: '2.1B', trending: true },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: true },
      { id: 'yt_fJ9rUzIMcZQ', youtubeId: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/maxresdefault.jpg', plays: '2.1B', trending: true },
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Don\'t Stop Me Now', artist: 'Queen', duration: '3:29', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg', plays: '1.4B', trending: false },
      { id: 'yt_uelHwf8o7_U', youtubeId: 'uelHwf8o7_U', title: 'Eye of the Tiger', artist: 'Survivor', duration: '4:04', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/uelHwf8o7_U/maxresdefault.jpg', plays: '1.2B', trending: false }
    ],
    rock: [
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: true },
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_fJ9rUzIMcZQ', youtubeId: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_uelHwf8o7_U', youtubeId: 'uelHwf8o7_U', title: 'Eye of the Tiger', artist: 'Survivor', duration: '4:04', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/uelHwf8o7_U/maxresdefault.jpg', plays: '1.2B', trending: false },
      { id: 'yt_8SbUC-UaAxE', youtubeId: '8SbUC-UaAxE', title: 'Hotel California', artist: 'Eagles', duration: '6:30', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/8SbUC-UaAxE/maxresdefault.jpg', plays: '1.1B', trending: false },
      { id: 'yt_Dn8-4tjPxD8', youtubeId: 'Dn8-4tjPxD8', title: 'Stairway to Heaven', artist: 'Led Zeppelin', duration: '8:02', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/Dn8-4tjPxD8/maxresdefault.jpg', plays: '1.3B', trending: false },
      { id: 'yt_QkF3oxziUI4', youtubeId: 'QkF3oxziUI4', title: 'Sweet Child O\' Mine', artist: 'Guns N\' Roses', duration: '5:03', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/QkF3oxziUI4/maxresdefault.jpg', plays: '2.5B', trending: false },
      { id: 'yt_1w7OgIMMRc', youtubeId: '1w7OgIMMRc', title: 'Wonderwall', artist: 'Oasis', duration: '4:18', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/1w7OgIMMRc/maxresdefault.jpg', plays: '1.8B', trending: false }
    ],
    pop: [
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', plays: '1.2B', trending: true },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg', plays: '8.4B', trending: true },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_YVkUvmDQ3HY', youtubeId: 'YVkUvmDQ3HY', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', duration: '4:30', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/YVkUvmDQ3HY/maxresdefault.jpg', plays: '5.2B', trending: true },
      { id: 'yt_pRpeEdMmmQ0', youtubeId: 'pRpeEdMmmQ0', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/pRpeEdMmmQ0/maxresdefault.jpg', plays: '3.8B', trending: true },
      { id: 'yt_ZYb8acA_5nA', youtubeId: 'ZYb8acA_5nA', title: 'Watermelon Sugar', artist: 'Harry Styles', duration: '2:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/ZYb8acA_5nA/maxresdefault.jpg', plays: '2.1B', trending: true },
      { id: 'yt_L_jWHffIx5E', youtubeId: 'L_jWHffIx5E', title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/L_jWHffIx5E/maxresdefault.jpg', plays: '6.1B', trending: false },
      { id: 'yt_JGwWNGJdvx8', youtubeId: 'JGwWNGJdvx8', title: 'Shake It Off', artist: 'Taylor Swift', duration: '3:39', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/maxresdefault.jpg', plays: '3.5B', trending: false }
    ],
    hiphop: [
      { id: 'yt_9bZkp7q19f0', youtubeId: '9bZkp7q19f0', title: 'Gangsta\'s Paradise', artist: 'Coolio ft. L.V.', duration: '4:04', genre: 'Hip Hop', thumbnail: 'https://img.youtube.com/vi/9bZkp7q19f0/maxresdefault.jpg', plays: '1.5B', trending: false },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: false },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg', plays: '8.4B', trending: true },
      { id: 'yt_YVkUvmDQ3HY', youtubeId: 'YVkUvmDQ3HY', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', duration: '4:30', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/YVkUvmDQ3HY/maxresdefault.jpg', plays: '5.2B', trending: true },
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', plays: '1.2B', trending: true },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_pRpeEdMmmQ0', youtubeId: 'pRpeEdMmmQ0', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/pRpeEdMmmQ0/maxresdefault.jpg', plays: '3.8B', trending: true },
      { id: 'yt_ZYb8acA_5nA', youtubeId: 'ZYb8acA_5nA', title: 'Watermelon Sugar', artist: 'Harry Styles', duration: '2:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/ZYb8acA_5nA/maxresdefault.jpg', plays: '2.1B', trending: true }
    ],
    electronic: [
      { id: 'yt_pRpeEdMmmQ0', youtubeId: 'pRpeEdMmmQ0', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Electronic', thumbnail: 'https://img.youtube.com/vi/pRpeEdMmmQ0/maxresdefault.jpg', plays: '3.8B', trending: true },
      { id: 'yt_ZYb8acA_5nA', youtubeId: 'ZYb8acA_5nA', title: 'Watermelon Sugar', artist: 'Harry Styles', duration: '2:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/ZYb8acA_5nA/maxresdefault.jpg', plays: '2.1B', trending: true },
      { id: 'yt_YVkUvmDQ3HY', youtubeId: 'YVkUvmDQ3HY', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', duration: '4:30', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/YVkUvmDQ3HY/maxresdefault.jpg', plays: '5.2B', trending: true },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg', plays: '8.4B', trending: true },
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', plays: '1.2B', trending: true },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_L_jWHffIx5E', youtubeId: 'L_jWHffIx5E', title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/L_jWHffIx5E/maxresdefault.jpg', plays: '6.1B', trending: false },
      { id: 'yt_JGwWNGJdvx8', youtubeId: 'JGwWNGJdvx8', title: 'Shake It Off', artist: 'Taylor Swift', duration: '3:39', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/maxresdefault.jpg', plays: '3.5B', trending: false }
    ],
    jazz: [
      { id: 'yt_uelHwf8o7_U', youtubeId: 'uelHwf8o7_U', title: 'Eye of the Tiger', artist: 'Survivor', duration: '4:04', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/uelHwf8o7_U/maxresdefault.jpg', plays: '1.2B', trending: false },
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: false },
      { id: 'yt_Dn8-4tjPxD8', youtubeId: 'Dn8-4tjPxD8', title: 'Stairway to Heaven', artist: 'Led Zeppelin', duration: '8:02', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/Dn8-4tjPxD8/maxresdefault.jpg', plays: '1.3B', trending: false },
      { id: 'yt_8SbUC-UaAxE', youtubeId: '8SbUC-UaAxE', title: 'Hotel California', artist: 'Eagles', duration: '6:30', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/8SbUC-UaAxE/maxresdefault.jpg', plays: '1.1B', trending: false },
      { id: 'yt_QkF3oxziUI4', youtubeId: 'QkF3oxziUI4', title: 'Sweet Child O\' Mine', artist: 'Guns N\' Roses', duration: '5:03', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/QkF3oxziUI4/maxresdefault.jpg', plays: '2.5B', trending: false },
      { id: 'yt_1w7OgIMMRc', youtubeId: '1w7OgIMMRc', title: 'Wonderwall', artist: 'Oasis', duration: '4:18', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/1w7OgIMMRc/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_fJ9rUzIMcZQ', youtubeId: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/maxresdefault.jpg', plays: '2.1B', trending: false }
    ],
    classical: [
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_Dn8-4tjPxD8', youtubeId: 'Dn8-4tjPxD8', title: 'Stairway to Heaven', artist: 'Led Zeppelin', duration: '8:02', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/Dn8-4tjPxD8/maxresdefault.jpg', plays: '1.3B', trending: false },
      { id: 'yt_8SbUC-UaAxE', youtubeId: '8SbUC-UaAxE', title: 'Hotel California', artist: 'Eagles', duration: '6:30', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/8SbUC-UaAxE/maxresdefault.jpg', plays: '1.1B', trending: false },
      { id: 'yt_QkF3oxziUI4', youtubeId: 'QkF3oxziUI4', title: 'Sweet Child O\' Mine', artist: 'Guns N\' Roses', duration: '5:03', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/QkF3oxziUI4/maxresdefault.jpg', plays: '2.5B', trending: false },
      { id: 'yt_1w7OgIMMRc', youtubeId: '1w7OgIMMRc', title: 'Wonderwall', artist: 'Oasis', duration: '4:18', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/1w7OgIMMRc/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_fJ9rUzIMcZQ', youtubeId: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/maxresdefault.jpg', plays: '2.1B', trending: false },
      { id: 'yt_uelHwf8o7_U', youtubeId: 'uelHwf8o7_U', title: 'Eye of the Tiger', artist: 'Survivor', duration: '4:04', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/uelHwf8o7_U/maxresdefault.jpg', plays: '1.2B', trending: false },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/maxresdefault.jpg', plays: '1.9B', trending: false }
    ],
    indie: [
      { id: 'yt_1w7OgIMMRc', youtubeId: '1w7OgIMMRc', title: 'Wonderwall', artist: 'Oasis', duration: '4:18', genre: 'Indie', thumbnail: 'https://img.youtube.com/vi/1w7OgIMMRc/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_ZYb8acA_5nA', youtubeId: 'ZYb8acA_5nA', title: 'Watermelon Sugar', artist: 'Harry Styles', duration: '2:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/ZYb8acA_5nA/maxresdefault.jpg', plays: '2.1B', trending: true },
      { id: 'yt_pRpeEdMmmQ0', youtubeId: 'pRpeEdMmmQ0', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/pRpeEdMmmQ0/maxresdefault.jpg', plays: '3.8B', trending: true },
      { id: 'yt_YVkUvmDQ3HY', youtubeId: 'YVkUvmDQ3HY', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', duration: '4:30', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/YVkUvmDQ3HY/maxresdefault.jpg', plays: '5.2B', trending: true },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg', plays: '8.4B', trending: true },
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', plays: '1.2B', trending: true },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/maxresdefault.jpg', plays: '1.8B', trending: false },
      { id: 'yt_L_jWHffIx5E', youtubeId: 'L_jWHffIx5E', title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:54', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/L_jWHffIx5E/maxresdefault.jpg', plays: '6.1B', trending: false }
    ]
  }

  const getFallbackVideos = (category, genre) => {
    const collection = fallbackCollection[category] || fallbackCollection.popular
    return genre && genre !== 'All'
      ? collection.filter(video => video.genre === genre)
      : collection
  };

  // Generate personalized music recommendations
  const generateRecommendations = () => {
    const allVideos = Object.values(fallbackCollection).flat()
    const userPreferences = getUserPreferences()
    const recommended = []

    // Get user's preferred genres and recently played songs
    const preferredGenres = userPreferences.genres || ['Pop', 'Rock', 'Hip Hop']
    const recentlyPlayed = userPreferences.recentlyPlayed || []

    // Prioritize songs from preferred genres
    const genreBasedRecommendations = allVideos
      .filter(video => preferredGenres.includes(video.genre))
      .sort((a, b) => {
        // Prioritize trending songs in preferred genres
        if (a.trending && !b.trending) return -1
        if (!a.trending && b.trending) return 1
        // Then by play count
        const playsA = parseFloat(a.plays.replace('B', ''))
        const playsB = parseFloat(b.plays.replace('B', ''))
        return playsB - playsA
      })
      .slice(0, 5)

    // Add some variety from other genres
    const otherGenres = allVideos
      .filter(video => !preferredGenres.includes(video.genre))
      .sort(() => 0.5 - Math.random())
      .slice(0, 2)

    // Add recently played similar songs (avoiding duplicates)
    const similarSongs = allVideos
      .filter(video =>
        recentlyPlayed.some(recent =>
          recent.genre === video.genre &&
          recent.id !== video.id
        ) &&
        !genreBasedRecommendations.find(rec => rec.id === video.id) &&
        !otherGenres.find(rec => rec.id === video.id)
      )
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)

    // Combine all recommendations
    const combinedRecommendations = [
      ...genreBasedRecommendations,
      ...otherGenres,
      ...similarSongs
    ]

    // Remove duplicates and limit to 8
    const uniqueRecommendations = combinedRecommendations
      .filter((video, index, self) => self.findIndex(v => v.id === video.id) === index)
      .slice(0, 8)
      .map(video => ({
        ...video,
        reason: getRecommendationReason(video, userPreferences)
      }))

    setRecommendations(uniqueRecommendations)
  }

  // Get user preferences (in a real app, this would come from a database)
  const getUserPreferences = () => {
    const savedPreferences = localStorage.getItem('userPreferences')
    if (savedPreferences) {
      return JSON.parse(savedPreferences)
    }

    // Default preferences based on common listening patterns
    return {
      genres: ['Pop', 'Rock', 'Hip Hop'],
      recentlyPlayed: [],
      favoriteArtists: [],
      listeningTime: 'evening'
    }
  }

  // Update user preferences when they play a song
  const updateUserPreferences = (video) => {
    const currentPreferences = getUserPreferences()

    // Add to recently played (keep only last 20)
    const recentlyPlayed = [video, ...currentPreferences.recentlyPlayed].slice(0, 20)

    // Update genre preferences based on listening history
    const genreCount = {}
    recentlyPlayed.forEach(track => {
      genreCount[track.genre] = (genreCount[track.genre] || 0) + 1
    })

    // Get top 3 genres
    const topGenres = Object.entries(genreCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([genre]) => genre)

    // Update artist preferences
    const artistCount = {}
    recentlyPlayed.forEach(track => {
      artistCount[track.artist] = (artistCount[track.artist] || 0) + 1
    })

    const favoriteArtists = Object.entries(artistCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([artist]) => artist)

    // Update preferences in localStorage
    const updatedPreferences = {
      ...currentPreferences,
      genres: topGenres.length > 0 ? topGenres : currentPreferences.genres,
      recentlyPlayed,
      favoriteArtists,
      lastUpdated: new Date().toISOString()
    }

    localStorage.setItem('userPreferences', JSON.stringify(updatedPreferences))

    // Refresh recommendations based on new preferences
    setTimeout(() => {
      generateRecommendations()
    }, 100)
  }

  // Enhanced recommendation reason based on user preferences
  const getRecommendationReason = (video, userPreferences) => {
    const reasons = []

    if (video.trending) {
      reasons.push('🔥 Trending now', '📈 Hot this week', '⭐ Popular pick')
    }

    if (userPreferences.genres && userPreferences.genres.includes(video.genre)) {
      reasons.push('🎯 Based on your taste', '💖 You might like this', '🎵 For ' + video.genre + ' fans')
    }

    if (video.plays && parseFloat(video.plays.replace('B', '')) > 2) {
      reasons.push('👥 Millions of plays', '🌟 Fan favorite', '💎 Highly rated')
    }

    // Fallback reasons
    const fallbackReasons = [
      '🎧 Discover new music',
      '🎼 Something different',
      '🎵 Fresh pick for you',
      '🎶 Curated selection',
      '🎪 Music adventure'
    ]

    const allReasons = [...reasons, ...fallbackReasons]
    return allReasons[Math.floor(Math.random() * allReasons.length)]
  }

  // Generate trending charts
  const generateTrendingCharts = () => {
    const trendingVideos = Object.values(fallbackCollection).flat()
      .filter(video => video.trending)
      .sort((a, b) => {
        const playsA = parseFloat(a.plays.replace('B', ''))
        const playsB = parseFloat(b.plays.replace('B', ''))
        return playsB - playsA
      })
      .slice(0, 10)
      .map((video, index) => ({
        ...video,
        rank: index + 1
      }))
    setTrendingCharts(trendingVideos)
  }



  const playVideo = (video) => {
    // Navigate to the dedicated player page
    const currentPlaylist = [...playlist]
    if (!currentPlaylist.find(track => track.id === video.id)) {
      currentPlaylist.push(video)
    }

    // Save playlist to localStorage for persistence
    localStorage.setItem('currentPlaylist', JSON.stringify(currentPlaylist))

    // Navigate to player page
    router.push({
      pathname: '/player',
      query: {
        video: JSON.stringify(video),
        playlist: JSON.stringify(currentPlaylist),
        index: currentPlaylist.findIndex(track => track.id === video.id)
      }
    })
  }

  const stopVideo = () => {
    setPlayingVideoId(null)
  }

  const addToPlaylist = (video) => {
    if (!playlist.find(track => track.id === video.id)) {
      const newPlaylist = [...playlist, video]
      setPlaylist(newPlaylist)
      localStorage.setItem('currentPlaylist', JSON.stringify(newPlaylist))
    }
  }

  const removeFromPlaylist = (videoId) => {
    const newPlaylist = playlist.filter(track => track.id !== videoId)
    setPlaylist(newPlaylist)
    localStorage.setItem('currentPlaylist', JSON.stringify(newPlaylist))
  }


  // Get unique genres for filter
  const genres = featuredVideos.length > 0
    ? ['All', ...new Set(featuredVideos.map(video => video.genre))]
    : ['All', 'Pop', 'Rock', 'Hip Hop', 'Electronic', 'Jazz', 'Classical', 'Indie']

  // Filter videos based on search term and genre
  const filteredVideos = featuredVideos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.artist.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGenre = selectedGenre === 'All' || video.genre === selectedGenre
    return matchesSearch && matchesGenre
  })

  // Category options
  const categories = [
    { value: 'popular', label: 'Popular' },
    { value: 'trending', label: 'Trending' },
    { value: 'rock', label: 'Rock' },
    { value: 'pop', label: 'Pop' },
    { value: 'hiphop', label: 'Hip Hop' },
    { value: 'electronic', label: 'Electronic' },
    { value: 'jazz', label: 'Jazz' },
    { value: 'classical', label: 'Classical' },
    { value: 'indie', label: 'Indie' }
  ];

  return (
    <>
      <Head>
        <title>Music - Music Streaming Learning Studio</title>
        <meta name="description" content="Listen to your favorite music videos" />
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
            color: '#00d4ff',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(0, 255, 255, 0.1)',
            border: '1px solid #00d4ff'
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
        <style jsx>{`
          .videoPlayerContainer {
            position: relative;
            width: 100%;
            height: 200px;
            background: #000;
            border-radius: 8px;
            overflow: hidden;
          }

          .videoIframe {
            width: 100%;
            height: 100%;
            border: none;
          }

          .stopButton {
            position: absolute;
            top: 8px;
            right: 8px;
            background: rgba(255, 0, 0, 0.8);
            color: white;
            border: none;
            border-radius: 50%;
            width: 32px;
            height: 32px;
            font-size: 14px;
            cursor: pointer;
            z-index: 10;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .stopButton:hover {
            background: rgba(255, 0, 0, 1);
          }

          /* Make layout more compact to reduce scrolling */
          .musicSection, .recommendationsSection, .trendingSection {
            margin-bottom: 2rem !important;
          }

          .videoGrid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 1rem;
            max-height: none !important;
          }

          .videoCard {
            max-height: 300px;
          }

          .videoCard.playing {
            grid-column: 1 / -1;
            max-width: 600px;
            margin: 0 auto;
          }

          @media (max-width: 768px) {
            .videoGrid {
              grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
              gap: 0.5rem;
            }
          }
        `}</style>
        <section className={styles.musicSection}>
          <h1>🎵 Music Discovery</h1>
          <p>Search and discover amazing music from YouTube</p>

          {/* Enhanced Search Section - More Prominent */}
          <div className={styles.enhancedSearchSection}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="🔍 Search for songs, artists, or albums..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
                autoFocus
              />
              <span className={styles.searchIcon}>🎵</span>
            </div>

            <div className={styles.filterSection}>
              <label htmlFor="genreFilter">Genre:</label>
              <select
                id="genreFilter"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className={styles.genreFilter}
              >
                {genres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Selection - Secondary to Search */}
          {!searchTerm.trim() && (
            <div className={styles.categorySection}>
              <h3>Or browse by category:</h3>
              <div className={styles.categoryTabs}>
                {categories.map(category => (
                  <button
                    key={category.value}
                    className={`${styles.categoryTab} ${currentCategory === category.value ? styles.active : ''}`}
                    onClick={() => {
                      setCurrentCategory(category.value)
                      setSelectedGenre('All')
                      setSearchTerm('')
                    }}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Enhanced Results Info */}
          <div className={styles.resultsInfo}>
            {searchTerm.trim() ? (
              <div className={styles.searchResultsHeader}>
                <h3>🔍 Search Results for "{searchTerm}"</h3>
                <p>Found {filteredVideos.length} songs</p>
              </div>
            ) : (
              <div className={styles.categoryResultsHeader}>
                <h3>🎵 {categories.find(cat => cat.value === currentCategory)?.label || 'Popular'} Music</h3>
                <p>Showing {filteredVideos.length} songs</p>
              </div>
            )}

            {(searchTerm || selectedGenre !== 'All') && (
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedGenre('All')
                }}
                className={styles.clearFilters}
              >
                ✕ Clear {searchTerm ? 'Search' : 'Filters'}
              </button>
            )}
          </div>

          {loading ? (
            <div className={styles.loadingSection}>
              <div className={styles.loadingSpinner}></div>
              <p>
                {searchTerm.trim()
                  ? `Searching for "${searchTerm}"...`
                  : 'Loading amazing music content...'
                }
              </p>
            </div>
          ) : filteredVideos.length > 0 ? (
            <div className={`${styles.videoGrid} ${searchTerm.trim() ? styles.searchResults : ''}`}>
              {filteredVideos.map((video) => (
              <div key={video.id} className={`${styles.videoCard} ${searchTerm.trim() ? styles.searchResultCard : ''}`}>
                <div className={styles.videoThumbnail}>
                  {playingVideoId === video.id ? (
                    <div className={styles.videoPlayerContainer}>
                      <iframe
                        src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className={styles.videoIframe}
                      />
                      <button
                        className={styles.stopButton}
                        onClick={stopVideo}
                        title="Stop video"
                      >
                        ⏹️
                      </button>
                    </div>
                  ) : (
                    <>
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        onClick={() => playVideo(video)}
                        loading="lazy"
                      />
                      <div className={styles.playOverlay} onClick={() => playVideo(video)}>
                        <span className={styles.playIcon}>▶️</span>
                      </div>
                      <span className={styles.duration}>{video.duration}</span>
                    </>
                  )}
                  {searchTerm.trim() && (
                    <div className={styles.searchMatchBadge}>
                      <span>🔍 Match</span>
                    </div>
                  )}
                </div>
                <div className={styles.videoInfo}>
                  <h3>{video.title}</h3>
                  <p className={styles.artist}>{video.artist}</p>
                  {video.genre && (
                    <span className={styles.genreTag}>{video.genre}</span>
                  )}
                </div>
                <div className={styles.videoActions}>
                  <button
                    className={styles.playButton}
                    onClick={() => playVideo(video)}
                  >
                    ▶️ Play Now
                  </button>
                  <button
                    className={styles.addToPlaylistButton}
                    onClick={() => addToPlaylist(video)}
                  >
                    ➕ Add to Playlist
                  </button>
                </div>
              </div>
              ))}
            </div>
          ) : searchTerm.trim() ? (
            <div className={styles.noResultsSection}>
              <div className={styles.noResultsIcon}>🔍</div>
              <h3>No songs found for "{searchTerm}"</h3>
              <p>Try adjusting your search terms or browse by category instead.</p>
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedGenre('All')
                }}
                className={styles.browseButton}
              >
                Browse All Music
              </button>
            </div>
          ) : (
            <div className={styles.noResultsSection}>
              <div className={styles.noResultsIcon}>🎵</div>
              <h3>No songs available</h3>
              <p>Check your YouTube API key configuration or try again later.</p>
            </div>
          )}
        </section>

        {/* Music Recommendations Section */}
        <section className={styles.recommendationsSection}>
          <h2>🎯 Recommended for You</h2>
          <p>Discover new music tailored just for you</p>
          <div className={styles.recommendationsGrid}>
            {recommendations.map((video) => (
              <div key={`rec-${video.id}`} className={styles.videoCard}>
                <div className={styles.videoThumbnail}>
                  {playingVideoId === video.id ? (
                    <div className={styles.videoPlayerContainer}>
                      <iframe
                        src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className={styles.videoIframe}
                      />
                      <button
                        className={styles.stopButton}
                        onClick={stopVideo}
                        title="Stop video"
                      >
                        ⏹️
                      </button>
                    </div>
                  ) : (
                    <>
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        onClick={() => playVideo(video)}
                      />
                      <div className={styles.playOverlay} onClick={() => playVideo(video)}>
                        <span className={styles.playIcon}>▶️</span>
                      </div>
                      <span className={styles.duration}>{video.duration}</span>
                    </>
                  )}
                  <div className={styles.recommendationBadge}>
                    <span className={styles.recommendationReason}>{video.reason}</span>
                  </div>
                </div>
                <div className={styles.videoInfo}>
                  <h3>{video.title}</h3>
                  <p className={styles.artist}>{video.artist}</p>
                  <span className={styles.plays}>{video.plays} plays</span>
                </div>
                <div className={styles.videoActions}>
                  <button
                    className={styles.playButton}
                    onClick={() => playVideo(video)}
                  >
                    ▶️ Play
                  </button>
                  <button
                    className={styles.addToPlaylistButton}
                    onClick={() => addToPlaylist(video)}
                  >
                    ➕ Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Trending Charts Section */}
        <section className={styles.trendingSection}>
          <h2>📈 Trending Now</h2>
          <p>The hottest tracks everyone is listening to</p>
          <div className={styles.trendingList}>
            {trendingCharts.map((video) => (
              <div key={`trend-${video.id}`} className={styles.trendingItem}>
                <div className={styles.rankBadge}>
                  <span className={styles.rankNumber}>{video.rank}</span>
                </div>
                <div className={styles.trendingThumbnail}>
                  {playingVideoId === video.id ? (
                    <div className={styles.videoPlayerContainer}>
                      <iframe
                        src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className={styles.videoIframe}
                      />
                      <button
                        className={styles.stopButton}
                        onClick={stopVideo}
                        title="Stop video"
                      >
                        ⏹️
                      </button>
                    </div>
                  ) : (
                    <>
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        onClick={() => playVideo(video)}
                      />
                      <div className={styles.playOverlay} onClick={() => playVideo(video)}>
                        <span className={styles.playIcon}>▶️</span>
                      </div>
                    </>
                  )}
                </div>
                <div className={styles.trendingInfo}>
                  <h3>{video.title}</h3>
                  <p className={styles.artist}>{video.artist}</p>
                  <div className={styles.trendingStats}>
                    <span className={styles.plays}>{video.plays} plays</span>
                    <span className={styles.trendingBadge}>🔥 Trending</span>
                  </div>
                </div>
                <div className={styles.trendingActions}>
                  <button
                    className={styles.playButton}
                    onClick={() => playVideo(video)}
                  >
                    ▶️ Play
                  </button>
                  <button
                    className={styles.addToPlaylistButton}
                    onClick={() => addToPlaylist(video)}
                  >
                    ➕ Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Playlist Section */}
        {playlist.length > 0 && (
          <section className={styles.playlistSection}>
            <h2>Your Playlist ({playlist.length} tracks)</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '1rem',
              marginTop: '1rem'
            }}>
              {playlist.map((track, index) => (
                <div key={track.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'rgba(0, 255, 255, 0.1)',
                  borderRadius: '10px',
                  border: '2px solid #00d4ff',
                  gap: '1rem'
                }}>
                  <span style={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#00d4ff',
                    minWidth: '40px'
                  }}>
                    {index + 1}
                  </span>
                  <img
                    src={track.thumbnail}
                    alt={track.title}
                    style={{
                      width: '80px',
                      height: '60px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                    onClick={() => playVideo(track)}
                  />
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: '#fff' }}>
                      {track.title}
                    </h4>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#ccc' }}>
                      {track.artist}
                    </p>
                    <span style={{
                      background: '#00d4ff',
                      color: '#000',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold'
                    }}>
                      {track.genre}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => playVideo(track)}
                      style={{
                        background: '#00d4ff',
                        color: '#000',
                        border: 'none',
                        padding: '0.5rem',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        fontSize: '1rem'
                      }}
                      title="Play this track"
                    >
                      ▶️
                    </button>
                    <button
                      onClick={() => removeFromPlaylist(track.id)}
                      style={{
                        background: 'transparent',
                        color: '#ff6b6b',
                        border: '2px solid #ff6b6b',
                        padding: '0.5rem',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        fontSize: '1rem'
                      }}
                      title="Remove from playlist"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

       <footer className={styles.footer}>
          <p>&copy; 2025 Music Streaming Learning Studio. All rights reserved.</p>
        </footer>
      </main>


   </>
 )
}