const axios = require('axios');

class SpotifyService {
  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    // Vérifier que les credentials sont configurés
    if (!this.clientId || !this.clientSecret || this.clientId === 'undefined' || this.clientSecret === 'undefined') {
      const error = new Error('Spotify API credentials not configured. Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file. See ENV_SETUP.md for instructions.');
      error.code = 'SPOTIFY_CREDENTIALS_MISSING';
      throw error;
    }

    // Si le token est encore valide, le retourner
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Sinon, obtenir un nouveau token
    try {
      const response = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`
          }
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
      
      return this.accessToken;
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error === 'invalid_client') {
        const newError = new Error('Invalid Spotify API credentials. Please check your SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file.');
        newError.code = 'SPOTIFY_INVALID_CREDENTIALS';
        throw newError;
      }
      console.error('Error getting Spotify access token:', error.response?.data || error.message);
      throw error;
    }
  }

  async searchTracks(query, limit = 20) {
    try {
      const token = await this.getAccessToken();
      const response = await axios.get('https://api.spotify.com/v1/search', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          q: query,
          type: 'track',
          limit: limit
        }
      });

      return response.data.tracks.items.map(track => ({
        id: track.id,
        name: track.name,
        artists: track.artists.map(artist => artist.name).join(', '),
        album: track.album.name,
        albumArt: track.album.images[0]?.url || track.album.images[1]?.url || '',
        duration: track.duration_ms,
        previewUrl: track.preview_url,
        spotifyUri: track.uri,
        externalUrl: track.external_urls.spotify
      }));
    } catch (error) {
      console.error('Error searching tracks:', error);
      throw error;
    }
  }

  async getTrack(trackId) {
    try {
      const token = await this.getAccessToken();
      const response = await axios.get(`https://api.spotify.com/v1/tracks/${trackId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const track = response.data;
      return {
        id: track.id,
        name: track.name,
        artists: track.artists.map(artist => artist.name).join(', '),
        album: track.album.name,
        albumArt: track.album.images[0]?.url || track.album.images[1]?.url || '',
        duration: track.duration_ms,
        previewUrl: track.preview_url,
        spotifyUri: track.uri,
        externalUrl: track.external_urls.spotify
      };
    } catch (error) {
      console.error('Error getting track:', error);
      throw error;
    }
  }
}

module.exports = new SpotifyService();
