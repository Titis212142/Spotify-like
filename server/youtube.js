const axios = require('axios');

class YouTubeService {
  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY;
    this.baseUrl = 'https://www.googleapis.com/youtube/v3';
  }

  async searchVideos(query, limit = 20) {
    // Vérifier que l'API key est configurée
    if (!this.apiKey || this.apiKey === 'undefined') {
      const error = new Error('YouTube API key not configured. Please set YOUTUBE_API_KEY in .env file. See ENV_SETUP.md for instructions.');
      error.code = 'YOUTUBE_API_KEY_MISSING';
      throw error;
    }

    try {
      // Étape 1: Rechercher les vidéos
      const searchResponse = await axios.get(`${this.baseUrl}/search`, {
        params: {
          part: 'snippet',
          q: query,
          type: 'video',
          maxResults: limit,
          key: this.apiKey,
          videoCategoryId: '10' // Musique uniquement
        }
      });

      const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');

      // Étape 2: Obtenir les détails (durées) des vidéos
      let videosWithDetails = {};
      try {
        const detailsResponse = await axios.get(`${this.baseUrl}/videos`, {
          params: {
            part: 'contentDetails',
            id: videoIds,
            key: this.apiKey
          }
        });

        detailsResponse.data.items.forEach(video => {
          videosWithDetails[video.id] = this.parseDuration(video.contentDetails.duration);
        });
      } catch (detailsError) {
        console.error('Error fetching video details:', detailsError);
        // Continuer sans les durées si l'appel échoue
      }

      // Combiner les résultats
      return searchResponse.data.items.map(item => ({
        id: item.id.videoId,
        name: item.snippet.title,
        artists: item.snippet.channelTitle,
        album: item.snippet.channelTitle,
        albumArt: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url || '',
        duration: videosWithDetails[item.id.videoId] || null,
        previewUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        youtubeId: item.id.videoId,
        youtubeUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`,
        description: item.snippet.description,
        publishedAt: item.snippet.publishedAt
      }));
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        const newError = new Error(`YouTube API error: ${error.response.data.error.message}`);
        newError.code = 'YOUTUBE_API_ERROR';
        throw newError;
      }
      console.error('Error searching YouTube videos:', error);
      throw error;
    }
  }

  async getVideoDetails(videoId) {
    if (!this.apiKey || this.apiKey === 'undefined') {
      const error = new Error('YouTube API key not configured. Please set YOUTUBE_API_KEY in .env file.');
      error.code = 'YOUTUBE_API_KEY_MISSING';
      throw error;
    }

    try {
      const response = await axios.get(`${this.baseUrl}/videos`, {
        params: {
          part: 'snippet,contentDetails',
          id: videoId,
          key: this.apiKey
        }
      });

      if (!response.data.items || response.data.items.length === 0) {
        throw new Error('Video not found');
      }

      const video = response.data.items[0];
      const duration = this.parseDuration(video.contentDetails.duration);

      return {
        id: video.id,
        name: video.snippet.title,
        artists: video.snippet.channelTitle,
        album: video.snippet.channelTitle,
        albumArt: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium?.url || '',
        duration: duration,
        previewUrl: `https://www.youtube.com/watch?v=${video.id}`,
        youtubeId: video.id,
        youtubeUrl: `https://www.youtube.com/watch?v=${video.id}`,
        embedUrl: `https://www.youtube.com/embed/${video.id}`,
        description: video.snippet.description,
        publishedAt: video.snippet.publishedAt
      };
    } catch (error) {
      console.error('Error getting video details:', error);
      throw error;
    }
  }

  // Convertir la durée ISO 8601 en millisecondes
  parseDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return 0;

    const hours = (match[1] || '').replace('H', '') || 0;
    const minutes = (match[2] || '').replace('M', '') || 0;
    const seconds = (match[3] || '').replace('S', '') || 0;

    return (parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds)) * 1000;
  }
}

module.exports = new YouTubeService();
