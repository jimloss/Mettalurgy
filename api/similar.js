export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { band, vibe } = await req.json();
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return new Response(JSON.stringify({ 
      error: 'API key not configured',
      bands: [
        { name: "Check Spotify 'Fans Also Like'", reason: `Search ${band} on Spotify for similar artists` },
        { name: "Try r/ifyoulikeblank", reason: "Reddit community for music recommendations" },
        { name: "Last.fm Similar Artists", reason: "Crowd-sourced similar artist suggestions" }
      ]
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const vibeContext = vibe ? `The person recommending describes their sound as: "${vibe}". Use this to find artists with a similar vibe.` : '';

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search"
          }
        ],
        messages: [
          {
            role: "user",
            content: `Find 3 artists similar to "${band}" that fans would love. ${vibeContext}

IMPORTANT: Recommend artists from the SAME ERA and time period. For classic/vintage artists (jazz standards, classic rock, oldies, etc.), suggest their contemporaries - artists who were active and popular during the same decades. Do NOT suggest modern artists covering the same genre unless the original artist is contemporary.

Search for recommendations from sources like Spotify "Fans Also Like", Reddit music communities, AllMusic, Rolling Stone, and music history sites.

For each artist provide:
1. The exact artist name (spelled correctly for Spotify search)
2. One sentence explaining the connection - mention the era, style, and what makes them similar. Keep it concise and natural.

IMPORTANT: Respond ONLY with valid JSON, no citations, no extra text, no XML tags. Just this format:
{"bands": [{"name": "Artist Name", "reason": "Era and sonic reason here"}, {"name": "Artist Name 2", "reason": "Era and sonic reason here"}, {"name": "Artist Name 3", "reason": "Era and sonic reason here"}]}`
          }
        ]
      })
    });

    const data = await response.json();
    
    const textContent = data.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('');
    
    const cleanedText = textContent
      .replace(/<cite[^>]*>|<\/cite>/g, '')
      .replace(/<[^>]+>/g, '');
    
    const jsonMatch = cleanedText.match(/\{[\s\S]*"bands"[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      parsed.bands = parsed.bands.map(b => ({
        name: b.name.replace(/<[^>]+>/g, '').trim(),
        reason: b.reason.replace(/<[^>]+>/g, '').trim()
      }));
      return new Response(JSON.stringify({ bands: parsed.bands, searchedWeb: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    throw new Error('Could not parse response');
  } catch (err) {
    console.error('API error:', err);
    return new Response(JSON.stringify({
      bands: [
        { name: "Check Spotify 'Fans Also Like'", reason: `Search ${band} on Spotify for similar artists` },
        { name: "Try r/ifyoulikeblank", reason: "Reddit community for music recommendations" },
        { name: "Last.fm Similar Artists", reason: "Crowd-sourced similar artist suggestions" }
      ],
      searchedWeb: false
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
