import React, { useState, useEffect } from 'react';
import { Music, Plus, Loader2, Disc3, Sparkles, Trash2, Globe } from 'lucide-react';
import { supabase } from './supabase';

export default function App() {
  const [recommendations, setRecommendations] = useState([]);
  const [form, setForm] = useState({ person: '', month: '', year: '2025', band: '', vibe: '' });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [status, setStatus] = useState('');

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Load data from Supabase on mount
  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      const { data, error } = await supabase
        .from('recommendations')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform from database format
      const transformed = data.map(rec => ({
        id: rec.id,
        person: rec.person,
        month: rec.month,
        year: rec.year,
        band: rec.band,
        vibe: rec.vibe,
        similarBands: rec.similar_bands || [],
        searchedWeb: rec.searched_web,
        addedAt: new Date(rec.created_at).toLocaleDateString()
      }));
      
      setRecommendations(transformed);
    } catch (err) {
      console.error('Error loading:', err);
    } finally {
      setInitialLoading(false);
    }
  };

  const getSpotifySearchUrl = (bandName) => {
    return `https://open.spotify.com/search/${encodeURIComponent(bandName)}`;
  };

  const getSimilarBands = async (bandName, vibe) => {
    try {
      const response = await fetch('/api/similar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ band: bandName, vibe })
      });
      
      const data = await response.json();
      return { bands: data.bands, searchedWeb: data.searchedWeb !== false };
    } catch (err) {
      console.error('API error:', err);
      return {
        bands: [
          { name: "Check Spotify 'Fans Also Like'", reason: `Search ${bandName} on Spotify for similar artists` },
          { name: "Try r/ifyoulikeblank", reason: "Reddit community for music recommendations" },
          { name: "Last.fm Similar Artists", reason: "Crowd-sourced similar artist suggestions" }
        ],
        searchedWeb: false
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.person.trim() || !form.month || !form.band.trim()) {
      setStatus('Please fill in name, month, and band');
      return;
    }
    
    setLoading(true);
    setStatus('Searching for similar artists...');
    
    try {
      const result = await getSimilarBands(form.band, form.vibe);
      
      // Save to Supabase
      const { data, error } = await supabase
        .from('recommendations')
        .insert({
          person: form.person.trim(),
          month: form.month,
          year: form.year,
          band: form.band.trim(),
          vibe: form.vibe.trim() || null,
          similar_bands: result.bands,
          searched_web: result.searchedWeb
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // Add to local state
      const newRec = {
        id: data.id,
        person: data.person,
        month: data.month,
        year: data.year,
        band: data.band,
        vibe: data.vibe,
        similarBands: data.similar_bands,
        searchedWeb: data.searched_web,
        addedAt: new Date(data.created_at).toLocaleDateString()
      };
      
      setRecommendations(prev => [newRec, ...prev]);
      setForm({ person: '', month: '', year: '2025', band: '', vibe: '' });
      setStatus('Added!');
      
      setTimeout(() => setStatus(''), 2000);
    } catch (err) {
      console.error('Error:', err);
      setStatus('Error saving. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const deleteRec = async (id) => {
    try {
      const { error } = await supabase
        .from('recommendations')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      setRecommendations(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-black text-white p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Disc3 className="w-8 h-8 text-purple-400" />
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Monthly Music Club
            </h1>
          </div>
          <p className="text-slate-400 text-sm">Share a band, describe the vibe, discover more</p>
          <p className="text-slate-500 text-xs mt-1 flex items-center justify-center gap-1">
            <Globe className="w-3 h-3" />
            AI-powered • Searches Spotify, Reddit, reviews
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-slate-700">
          <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-400" />
            Add Your Pick
          </h2>
          
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Your name</label>
              <input
                type="text"
                placeholder="Name"
                value={form.person}
                onChange={(e) => setForm({...form, person: e.target.value})}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
            
            <div>
              <label className="block text-xs text-slate-400 mb-1">Month</label>
              <select
                value={form.month}
                onChange={(e) => setForm({...form, month: e.target.value})}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="">Select</option>
                {months.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          
          <div className="mb-3">
            <label className="block text-xs text-slate-400 mb-1">Artist (any artist!)</label>
            <input
              type="text"
              placeholder="e.g., Turnstile, Khruangbin, Ella Fitzgerald..."
              value={form.band}
              onChange={(e) => setForm({...form, band: e.target.value})}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="mb-3">
            <label className="block text-xs text-slate-400 mb-1">
              Describe the vibe <span className="text-slate-500">(helps find better matches)</span>
            </label>
            <textarea
              placeholder="e.g., chunky guitars, 3 chords, dual shouted vocals"
              value={form.vibe}
              onChange={(e) => setForm({...form, vibe: e.target.value})}
              rows={2}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          {status && (
            <p className={`text-sm mb-3 ${status.includes('Please') || status.includes('Error') ? 'text-red-400' : status.includes('Searching') ? 'text-blue-400' : 'text-green-400'}`}>
              {status}
            </p>
          )}
          
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 rounded-lg py-2.5 font-semibold text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching the web...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Add & Find Similar Artists
              </>
            )}
          </button>
        </div>

        {/* Recommendations List */}
        {recommendations.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" />
              Recommendations ({recommendations.length})
            </h2>
            
            {recommendations.map((rec) => (
              <div key={rec.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-purple-300">{rec.band}</h3>
                      <a
                        href={getSpotifySearchUrl(rec.band)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-500 hover:text-green-400 transition"
                        title="Open in Spotify"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                      </a>
                    </div>
                    <p className="text-slate-400 text-sm">
                      by <span className="text-white">{rec.person}</span> • {rec.month} {rec.year}
                    </p>
                  </div>
                  <button 
                    onClick={() => deleteRec(rec.id)}
                    className="text-slate-500 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {rec.vibe && (
                  <div className="bg-slate-700/30 rounded-lg p-2 mb-3 border-l-2 border-pink-500">
                    <p className="text-sm text-slate-300 italic">"{rec.vibe}"</p>
                  </div>
                )}
                
                <div className="border-t border-slate-700 pt-3 mt-3">
                  <p className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-pink-400" />
                    Similar artists
                    {rec.searchedWeb && (
                      <span className="ml-1 flex items-center gap-1 text-blue-400">
                        <Globe className="w-3 h-3" /> via web
                      </span>
                    )}
                  </p>
                  <div className="space-y-2">
                    {rec.similarBands && rec.similarBands.map((band, idx) => (
                      <div key={idx} className="bg-slate-700/30 rounded-lg p-2 flex items-start gap-2">
                        <span className="bg-purple-600/30 text-purple-300 rounded-full w-5 h-5 flex items-center justify-center text-xs font-semibold shrink-0">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-white text-sm">{band.name}</p>
                            <a
                              href={getSpotifySearchUrl(band.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-500 hover:text-green-400 transition shrink-0"
                              title="Open in Spotify"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                              </svg>
                            </a>
                          </div>
                          <p className="text-xs text-slate-400">{band.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {recommendations.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <Disc3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No recommendations yet</p>
            <p className="text-sm">Add the first artist to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
