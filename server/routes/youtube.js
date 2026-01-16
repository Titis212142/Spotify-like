const express = require('express');
const router = express.Router();
const youtubeService = require('../youtube');

// Rechercher des vidéos YouTube
router.get('/search', async (req, res) => {
  try {
    const { q, limit } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const videos = await youtubeService.searchVideos(q, parseInt(limit) || 20);
    res.json({ tracks: videos });
  } catch (error) {
    console.error('Search error:', error.message);
    
    if (error.code === 'YOUTUBE_API_KEY_MISSING') {
      return res.status(500).json({ 
        error: 'YouTube API not configured',
        message: 'Please set YOUTUBE_API_KEY in .env file',
        help: 'See ENV_SETUP.md for instructions'
      });
    }
    
    if (error.code === 'YOUTUBE_API_ERROR') {
      return res.status(500).json({ 
        error: 'YouTube API error',
        message: error.message
      });
    }
    
    res.status(500).json({ error: 'Failed to search videos', message: error.message });
  }
});

// Obtenir les détails d'une vidéo
router.get('/video/:id', async (req, res) => {
  try {
    const video = await youtubeService.getVideoDetails(req.params.id);
    res.json({ track: video });
  } catch (error) {
    console.error('Get video error:', error.message);
    
    if (error.code === 'YOUTUBE_API_KEY_MISSING') {
      return res.status(500).json({ 
        error: 'YouTube API not configured',
        message: 'Please set YOUTUBE_API_KEY in .env file',
        help: 'See ENV_SETUP.md for instructions'
      });
    }
    
    res.status(500).json({ error: 'Failed to get video', message: error.message });
  }
});

module.exports = router;
