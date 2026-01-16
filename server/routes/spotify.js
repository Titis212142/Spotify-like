const express = require('express');
const router = express.Router();
const spotifyService = require('../spotify');

// Rechercher des musiques
router.get('/search', async (req, res) => {
  try {
    const { q, limit } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const tracks = await spotifyService.searchTracks(q, parseInt(limit) || 20);
    res.json({ tracks });
  } catch (error) {
    console.error('Search error:', error.message);
    
    if (error.code === 'SPOTIFY_CREDENTIALS_MISSING') {
      return res.status(500).json({ 
        error: 'Spotify API not configured',
        message: 'Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file',
        help: 'See ENV_SETUP.md for instructions'
      });
    }
    
    if (error.code === 'SPOTIFY_INVALID_CREDENTIALS') {
      return res.status(500).json({ 
        error: 'Invalid Spotify API credentials',
        message: 'Please check your SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file'
      });
    }
    
    res.status(500).json({ error: 'Failed to search tracks', message: error.message });
  }
});

// Obtenir les détails d'une musique
router.get('/track/:id', async (req, res) => {
  try {
    const track = await spotifyService.getTrack(req.params.id);
    res.json({ track });
  } catch (error) {
    console.error('Get track error:', error.message);
    
    if (error.code === 'SPOTIFY_CREDENTIALS_MISSING') {
      return res.status(500).json({ 
        error: 'Spotify API not configured',
        message: 'Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file',
        help: 'See ENV_SETUP.md for instructions'
      });
    }
    
    if (error.code === 'SPOTIFY_INVALID_CREDENTIALS') {
      return res.status(500).json({ 
        error: 'Invalid Spotify API credentials',
        message: 'Please check your SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file'
      });
    }
    
    res.status(500).json({ error: 'Failed to get track', message: error.message });
  }
});

module.exports = router;
