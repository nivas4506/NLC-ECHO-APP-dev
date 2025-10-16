export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const {
    q: searchQuery,
    type = 'video',
    maxResults = 12,
    category = 'popular',
    genre
  } = req.query

  try {
    const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY

    if (!YOUTUBE_API_KEY) {
      console.warn('YouTube API key not configured, using fallback data')
      return res.status(200).json({
        tracks: getFallbackMusicCollection(category, genre),
        fallback: true,
        totalResults: 12
      })
    }

    let tracks = []

    if (searchQuery) {
      // Search for specific music
      tracks = await searchYouTubeMusic(searchQuery, maxResults, YOUTUBE_API_KEY)
    } else {
      // Fetch popular/trending music based on category
      tracks = await getPopularMusic(category, maxResults, YOUTUBE_API_KEY)
    }

    // Get video details including duration for each track
    const tracksWithDetails = await getVideoDetails(tracks, YOUTUBE_API_KEY)

    res.status(200).json({
      tracks: tracksWithDetails,
      totalResults: tracksWithDetails.length,
      category: category || 'popular'
    })

  } catch (error) {
    console.error('YouTube API error:', error)

    // Fallback to curated music collection
    const fallbackTracks = getFallbackMusicCollection(category, genre)
    res.status(200).json({
      tracks: fallbackTracks,
      totalResults: fallbackTracks.length,
      fallback: true,
      error: error.message
    })
  }
}

async function searchYouTubeMusic(searchQuery, maxResults, apiKey) {
  const baseUrl = 'https://www.googleapis.com/youtube/v3/search'
  const params = new URLSearchParams({
    part: 'snippet',
    q: `${searchQuery} music official video`,
    type: 'video',
    maxResults: maxResults,
    key: apiKey,
    order: 'relevance',
    safeSearch: 'strict',
    videoCategoryId: '10' // Music category
  })

  const response = await fetch(`${baseUrl}?${params}`)

  if (!response.ok) {
    throw new Error(`YouTube search API error: ${response.status}`)
  }

  const data = await response.json()

  return data.items.map((item, index) => ({
    id: `yt_${item.id.videoId}`,
    youtubeId: item.id.videoId,
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    duration: '0:00', // Will be updated with details API
    genre: 'Music',
    thumbnail: item.snippet.thumbnails.medium.url,
    description: item.snippet.description,
    publishedAt: item.snippet.publishedAt
  }))
}

async function getPopularMusic(category, maxResults, apiKey) {
  // Use different search terms based on category
  const categoryQueries = {
    popular: 'top music hits 2024 official video',
    trending: 'trending music songs official video',
    rock: 'best rock songs official video',
    pop: 'best pop songs official video',
    hiphop: 'best hip hop songs official video',
    electronic: 'best electronic music official video',
    jazz: 'best jazz songs official video',
    classical: 'best classical music official video',
    indie: 'best indie songs official video'
  }

  const query = categoryQueries[category] || categoryQueries.popular

  return await searchYouTubeMusic(query, maxResults, apiKey)
}

async function getVideoDetails(tracks, apiKey) {
  if (tracks.length === 0) return tracks

  // Get video IDs for details API call
  const videoIds = tracks.map(track => track.youtubeId).join(',')

  const detailsUrl = 'https://www.googleapis.com/youtube/v3/videos'
  const detailsParams = new URLSearchParams({
    part: 'contentDetails,snippet',
    id: videoIds,
    key: apiKey
  })

  try {
    const response = await fetch(`${detailsUrl}?${detailsParams}`)

    if (!response.ok) {
      console.warn('Failed to fetch video details, using basic info')
      return tracks
    }

    const data = await response.json()

    // Create a map of video ID to details
    const detailsMap = new Map()
    data.items.forEach(item => {
      const duration = parseDuration(item.contentDetails.duration)
      detailsMap.set(item.id, {
        duration: duration,
        genre: extractGenreFromTags(item.snippet.tags)
      })
    })

    // Update tracks with detailed information
    return tracks.map(track => {
      const details = detailsMap.get(track.youtubeId)
      return {
        ...track,
        duration: details?.duration || track.duration,
        genre: details?.genre || track.genre
      }
    })

  } catch (error) {
    console.warn('Error fetching video details:', error)
    return tracks
  }
}

function parseDuration(duration) {
  // Parse ISO 8601 duration (PT4M13S)
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)

  if (!match) return '0:00'

  const hours = parseInt(match[1] || 0)
  const minutes = parseInt(match[2] || 0)
  const seconds = parseInt(match[3] || 0)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function extractGenreFromTags(tags) {
  if (!tags) return 'Music'

  const genreKeywords = {
    'rock': 'Rock',
    'pop': 'Pop',
    'hip hop': 'Hip Hop',
    'rap': 'Hip Hop',
    'electronic': 'Electronic',
    'edm': 'Electronic',
    'jazz': 'Jazz',
    'classical': 'Classical',
    'indie': 'Indie',
    'alternative': 'Indie',
    'r&b': 'R&B',
    'soul': 'R&B',
    'country': 'Country',
    'folk': 'Folk'
  }

  for (const tag of tags) {
    const lowerTag = tag.toLowerCase()
    for (const [keyword, genre] of Object.entries(genreKeywords)) {
      if (lowerTag.includes(keyword)) {
        return genre
      }
    }
  }

  return 'Music'
}

function getFallbackMusicCollection(category, genre) {
  const musicCollection = {
    popular: [
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', description: 'Rick Astley - Never Gonna Give You Up (Official Video)', publishedAt: '2009-10-25T06:57:33Z' },
      { id: 'yt_kJQP7kiw5Fk', youtubeId: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi ft. Daddy Yankee', duration: '4:42', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/mqdefault.jpg', description: 'Luis Fonsi - Despacito ft. Daddy Yankee', publishedAt: '2017-01-12T22:00:00Z' },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:55', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/mqdefault.jpg', description: 'Lady Gaga - Bad Romance (Official Music Video)', publishedAt: '2009-11-24T00:00:00Z' },
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/mqdefault.jpg', description: 'Nirvana - Smells Like Teen Spirit (Official Music Video)', publishedAt: '2009-06-16T00:00:00Z' },
      { id: 'yt_8a9Q0dO4XjE', youtubeId: '8a9Q0dO4XjE', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/8a9Q0dO4XjE/mqdefault.jpg', description: 'Queen - Bohemian Rhapsody (Official Video)', publishedAt: '2008-08-01T00:00:00Z' },
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Godzilla', artist: 'Eminem ft. Juice WRLD', duration: '3:30', genre: 'Hip Hop', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/mqdefault.jpg', description: 'Eminem - Godzilla ft. Juice WRLD (Official Video)', publishedAt: '2020-03-09T00:00:00Z' }
    ],
    rock: [
      { id: 'yt_hTWKbfoikeg', youtubeId: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', duration: '5:01', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/hTWKbfoikeg/mqdefault.jpg', description: 'Nirvana - Smells Like Teen Spirit', publishedAt: '2009-06-16T00:00:00Z' },
      { id: 'yt_8a9Q0dO4XjE', youtubeId: '8a9Q0dO4XjE', title: 'Bohemian Rhapsody', artist: 'Queen', duration: '5:55', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/8a9Q0dO4XjE/mqdefault.jpg', description: 'Queen - Bohemian Rhapsody', publishedAt: '2008-08-01T00:00:00Z' },
      { id: 'yt_ZE7x3kxtlXU', youtubeId: 'ZE7x3kxtlXU', title: 'Stairway to Heaven', artist: 'Led Zeppelin', duration: '8:02', genre: 'Rock', thumbnail: 'https://img.youtube.com/vi/ZE7x3kxtlXU/mqdefault.jpg', description: 'Led Zeppelin - Stairway to Heaven', publishedAt: '2009-10-03T00:00:00Z' }
    ],
    pop: [
      { id: 'yt_dQw4w9WgXcQ', youtubeId: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: '3:33', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg', description: 'Rick Astley - Never Gonna Give You Up', publishedAt: '2009-10-25T06:57:33Z' },
      { id: 'yt_y6120QOlsfU', youtubeId: 'y6120QOlsfU', title: 'Bad Romance', artist: 'Lady Gaga', duration: '4:55', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/mqdefault.jpg', description: 'Lady Gaga - Bad Romance', publishedAt: '2009-11-24T00:00:00Z' },
      { id: 'yt_5qm8PH4xAss', youtubeId: '5qm8PH4xAss', title: 'Blinding Lights', artist: 'The Weeknd', duration: '3:20', genre: 'Pop', thumbnail: 'https://img.youtube.com/vi/5qm8PH4xAss/mqdefault.jpg', description: 'The Weeknd - Blinding Lights', publishedAt: '2019-12-06T00:00:00Z' }
    ],
    'hip hop': [
      { id: 'yt_kffacxfA7G4', youtubeId: 'kffacxfA7G4', title: 'Godzilla', artist: 'Eminem ft. Juice WRLD', duration: '3:30', genre: 'Hip Hop', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/mqdefault.jpg', description: 'Eminem - Godzilla ft. Juice WRLD', publishedAt: '2020-03-09T00:00:00Z' },
      { id: 'yt_DcUyrRndwKU', youtubeId: 'DcUyrRndwKU', title: 'Old Town Road', artist: 'Lil Nas X ft. Billy Ray Cyrus', duration: '2:37', genre: 'Hip Hop', thumbnail: 'https://img.youtube.com/vi/DcUyrRndwKU/mqdefault.jpg', description: 'Lil Nas X - Old Town Road', publishedAt: '2019-03-05T00:00:00Z' }
    ],
    electronic: [
      { id: 'yt_YE7VzlLtp-4', youtubeId: 'YE7VzlLtp-4', title: 'Strobe', artist: 'Deadmau5', duration: '10:34', genre: 'Electronic', thumbnail: 'https://img.youtube.com/vi/YE7VzlLtp-4/mqdefault.jpg', description: 'Deadmau5 - Strobe', publishedAt: '2010-09-15T00:00:00Z' }
    ],
    jazz: [
      { id: 'yt_tKoIKLB7m3s', youtubeId: 'tKoIKLB7m3s', title: 'So What', artist: 'Miles Davis', duration: '9:22', genre: 'Jazz', thumbnail: 'https://img.youtube.com/vi/tKoIKLB7m3s/mqdefault.jpg', description: 'Miles Davis - So What', publishedAt: '2013-02-22T00:00:00Z' }
    ],
    classical: [
      { id: 'yt_jgpJVI3tDbY', youtubeId: 'jgpJVI3tDbY', title: 'Moonlight Sonata', artist: 'Beethoven', duration: '15:03', genre: 'Classical', thumbnail: 'https://img.youtube.com/vi/jgpJVI3tDbY/mqdefault.jpg', description: 'Beethoven - Moonlight Sonata', publishedAt: '2008-02-28T00:00:00Z' }
    ],
    indie: [
      { id: 'yt_RF0HhrwIwp0', youtubeId: 'RF0HhrwIwp0', title: 'Take Me To Church', artist: 'Hozier', duration: '4:02', genre: 'Indie', thumbnail: 'https://img.youtube.com/vi/RF0HhrwIwp0/mqdefault.jpg', description: 'Hozier - Take Me To Church', publishedAt: '2014-03-25T00:00:00Z' }
    ]
  }

  const collectionKey = category && musicCollection[category] ? category : 'popular'
  let tracks = musicCollection[collectionKey] || musicCollection.popular

  // Filter by genre if specified
  if (genre && genre !== 'All') {
    tracks = tracks.filter(track => track.genre.toLowerCase() === genre.toLowerCase())
  }

  return tracks.slice(0, 12)
}
