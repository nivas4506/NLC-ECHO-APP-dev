import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { message, context } = req.body

  if (!message) {
    return res.status(400).json({ error: 'Message is required' })
  }

  try {
    // Create a music-focused AI assistant prompt
    const systemPrompt = `You are an AI music assistant for a music streaming and learning platform. You help users with:

    - Music recommendations and discovery
    - Playlist creation and curation
    - Song analysis and insights
    - Music theory explanations
    - Artist and genre information
    - Mood-based music suggestions
    - Learning music concepts

    Always be helpful, engaging, and provide specific music-related recommendations when possible. If recommending songs, include artist names and brief reasons why. Keep responses conversational but informative.

    Current context: ${context || 'General music assistance'}`

    const completion = await openai.chat.completions.create({
      model: process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    })

    const response = completion.choices[0].message.content

    res.status(200).json({ response })
  } catch (error) {
    console.error('OpenAI API error:', error)

    // Fallback to mock response if API fails
    const fallbackResponse = generateFallbackResponse(message)
    res.status(200).json({ response: fallbackResponse })
  }
}

function generateFallbackResponse(message) {
  const input = message.toLowerCase()

  if (input.includes('recommend') || input.includes('suggest')) {
    return "I'd recommend checking out some great tracks like 'Bohemian Rhapsody' by Queen, 'Shape of You' by Ed Sheeran, and 'Billie Jean' by Michael Jackson. These are timeless classics that showcase different styles and eras of music!"
  }
  if (input.includes('playlist') || input.includes('create')) {
    return "I can help you create an amazing playlist! Based on your preferences, I'd suggest a mix of pop, rock, and jazz tracks. The playlist 'AI Curated Mix' has been created with 15 carefully selected songs!"
  }
  if (input.includes('mood') || input.includes('feeling')) {
    return "Mood-based playlists are my specialty! Tell me how you're feeling (happy, energetic, relaxed, focused) and I'll curate the perfect soundtrack for you with songs that match your emotional state."
  }
  if (input.includes('analyze') || input.includes('song')) {
    return "I love analyzing music! Share a song title and artist with me, and I can provide insights about its genre, tempo, mood, musical structure, and even suggest similar tracks you might enjoy."
  }
  if (input.includes('genre') || input.includes('discover')) {
    return "Music discovery is exciting! If you're looking to explore new genres, I recommend trying indie pop, alternative rock, or neo-soul. I can create a discovery playlist with emerging artists in these genres!"
  }
  if (input.includes('theory') || input.includes('learn')) {
    return "Music theory is fascinating! I can help explain concepts like scales, chord progressions, harmony, rhythm, and more. What specific topic would you like to learn about?"
  }

  return "I'm your AI music assistant, ready to help with recommendations, playlist creation, song analysis, music theory, and discovering new artists! What would you like to explore today?"
}