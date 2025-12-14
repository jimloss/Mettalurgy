# Monthly Music Club 🎵

A shared music recommendation app for you and your friends. Add an artist, describe the vibe, and AI finds similar artists from the same era.

## Deploy to Vercel (5 minutes)

### Step 1: Get an Anthropic API Key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account or sign in
3. Go to API Keys and create a new key
4. Copy and save the key

### Step 2: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click "Add New Project"
3. Choose "Upload" and drag the entire `music-club-app` folder
4. Before deploying, click "Environment Variables"
5. Add: `ANTHROPIC_API_KEY` = your API key from Step 1
6. Click "Deploy"

### Step 3: Get Your URL
After deployment, Vercel gives you a URL like `music-club-xyz.vercel.app`

### Step 4 (Optional): Connect Your Domain
1. In Vercel, go to your project → Settings → Domains
2. Add your domain (e.g., `music.yourdomain.com`)
3. In Namecheap, add a CNAME record pointing to `cname.vercel-dns.com`

## That's it!
Share the URL with your friends and start adding music recommendations.

## Features
- 🎸 Any artist, any genre, any era
- 🔍 AI searches Spotify, Reddit, AllMusic for similar artists
- 📅 Same-era recommendations (classic artists get classic suggestions)
- 🟢 Spotify links on everything
- 💬 Vibe descriptions help find better matches
- 👥 Everyone sees the same shared list

## Tech Stack
- React + Vite
- Supabase (database)
- Vercel (hosting + serverless functions)
- Anthropic Claude API (AI recommendations)
