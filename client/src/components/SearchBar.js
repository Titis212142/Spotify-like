import React, { useState, useMemo } from 'react';
import axios from 'axios';
import './SearchBar.css';
import { FiSearch, FiMusic, FiPlus } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Cache pour les résultats de recherche
const searchCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const SearchBar = ({ onSearch, onAddToQueue, searchResults }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const searchKey = query.trim().toLowerCase();
    
    // Vérifier le cache
    const cached = searchCache.get(searchKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setResults(cached.data);
      onSearch(cached.data);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/youtube/search`, {
        params: { q: query, limit: 20 }
      });
      
      // Mettre en cache
      searchCache.set(searchKey, {
        data: response.data.tracks,
        timestamp: Date.now()
      });
      
      setResults(response.data.tracks);
      onSearch(response.data.tracks);
    } catch (error) {
      console.error('Search error:', error);
      
      let errorMessage = 'Erreur lors de la recherche.';
      
      if (error.response?.data?.error === 'YouTube API not configured') {
        errorMessage = '⚠️ YouTube API non configurée\n\n' +
          'Pour utiliser la recherche de musiques, vous devez configurer votre clé API YouTube.\n\n' +
          '1. Créez un fichier .env à la racine du projet\n' +
          '2. Ajoutez votre YOUTUBE_API_KEY\n' +
          '3. Consultez ENV_SETUP.md pour les instructions détaillées\n\n' +
          'Redémarrez le serveur après avoir configuré la clé API.';
      } else if (error.response?.data?.error === 'YouTube API error') {
        errorMessage = '❌ Erreur YouTube API\n\n' +
          error.response.data.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="search-bar-container">
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-wrapper">
          <FiSearch className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une musique sur YouTube..."
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Recherche...' : 'Rechercher'}
          </button>
        </div>
      </form>

      {results.length > 0 && (
        <div className="search-results">
          <h3>Résultats de recherche</h3>
          <div className="results-list">
            {results.map((track) => (
              <div key={track.id} className="result-item">
                <div className="result-art">
                  {track.albumArt ? (
                    <img 
                      src={track.albumArt} 
                      alt={track.album}
                      loading="lazy"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="result-art-placeholder" style={{ display: track.albumArt ? 'none' : 'flex' }}>
                    <FiMusic />
                  </div>
                </div>
                <div className="result-info">
                  <div className="result-title">{track.name}</div>
                  <div className="result-artist">{track.artists}</div>
                  <div className="result-album">{track.album}</div>
                </div>
                <div className="result-actions">
                  <div className="result-duration">
                    {track.duration ? formatDuration(track.duration) : '--:--'}
                  </div>
                  <button
                    className="add-button"
                    onClick={() => onAddToQueue(track)}
                    title="Ajouter à la file d'attente"
                  >
                    <FiPlus /> Ajouter
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
