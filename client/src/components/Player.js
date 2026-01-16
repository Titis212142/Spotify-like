import React, { useEffect, useState, useRef } from 'react';
import './Player.css';
import {
  FiPlay,
  FiPause,
  FiSkipForward,
  FiMaximize2
} from 'react-icons/fi';

const Player = ({
  currentTrack,
  isPlaying,
  currentTime,
  volume,
  onPlay,
  onPause,
  onNext,
  onSeek,
  onVolumeChange,
  onTimeUpdate,
  audioRef,
  nextTrack
}) => {
  const youtubePlayerRef = useRef(null);
  const youtubePlayerReady = useRef(false);
  const isInitializing = useRef(false);
  const lastPlayState = useRef(null);
  const nextTrackPlayerRef = useRef(null); // Player pour précharger la musique suivante

  // Initialiser YouTube Player
  useEffect(() => {
    if (!currentTrack?.youtubeId) {
      // Nettoyer le player si pas de track
      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch (e) {
          console.error('Error destroying player:', e);
        }
        youtubePlayerRef.current = null;
        youtubePlayerReady.current = false;
      }
      return;
    }

    const initYouTubePlayer = () => {
      // Vérifier si l'API YouTube est chargée
      if (!window.YT || !window.YT.Player) {
        console.log('Waiting for YouTube API...');
        // Si l'API n'est pas encore chargée, définir le callback
        if (!window.onYouTubeIframeAPIReady) {
          window.onYouTubeIframeAPIReady = () => {
            console.log('YouTube API ready - initializing player');
            initYouTubePlayer();
          };
        }
        // Réessayer après un court délai
        setTimeout(initYouTubePlayer, 200);
        return;
      }

      console.log('YouTube API loaded, creating player for:', currentTrack.youtubeId);

      // Si le player existe déjà, charger la nouvelle vidéo
      if (youtubePlayerRef.current && youtubePlayerReady.current) {
        try {
          isInitializing.current = true;
          lastPlayState.current = null; // Réinitialiser pour forcer la mise à jour
          
          // Si on a un temps de départ, charger la vidéo avec ce temps
          if (currentTime > 0) {
            const startSeconds = currentTime / 1000;
            console.log('Loading video with start time:', startSeconds, 'seconds');
            youtubePlayerRef.current.loadVideoById({
              videoId: currentTrack.youtubeId,
              startSeconds: startSeconds
            });
          } else {
            youtubePlayerRef.current.loadVideoById(currentTrack.youtubeId);
          }
          
          // Le player sera prêt via onStateChange
          setTimeout(() => {
            isInitializing.current = false;
          }, 1000);
          return;
        } catch (e) {
          console.error('Error loading video:', e);
          isInitializing.current = false;
          // Si erreur, recréer le player
          try {
            youtubePlayerRef.current.destroy();
          } catch (destroyError) {
            console.error('Error destroying player:', destroyError);
          }
          youtubePlayerRef.current = null;
          youtubePlayerReady.current = false;
        }
      }

      // Vérifier que le div existe
      const playerDiv = document.getElementById('youtube-player');
      if (!playerDiv) {
        setTimeout(initYouTubePlayer, 100);
        return;
      }

      // Créer un nouveau player
      isInitializing.current = true;
      lastPlayState.current = null; // Réinitialiser
      try {
        youtubePlayerRef.current = new window.YT.Player('youtube-player', {
          videoId: currentTrack.youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            enablejsapi: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0
          },
          events: {
            onReady: (event) => {
              console.log('YouTube player ready');
              youtubePlayerReady.current = true;
              isInitializing.current = false;
              event.target.setVolume(volume * 100);
              
              // Obtenir la durée de la vidéo
              try {
                const duration = event.target.getDuration();
                if (duration && duration > 0) {
                  console.log('Video duration:', duration, 'seconds');
                }
              } catch (e) {
                console.error('Error getting duration:', e);
              }
              
              // Si une musique est en cours et qu'on a un temps de départ, se positionner au bon endroit
              if (currentTrack && currentTime > 0) {
                try {
                  const seekTime = currentTime / 1000; // Convertir en secondes
                  console.log('Seeking to:', seekTime, 'seconds on player ready');
                  event.target.seekTo(seekTime, true);
                } catch (e) {
                  console.error('Error seeking on ready:', e);
                }
              }
              
              // Si une musique est en cours et qu'on a un temps de départ, se positionner au bon endroit
              if (currentTrack && currentTime > 0) {
                try {
                  const seekTime = currentTime / 1000; // Convertir en secondes
                  console.log('Seeking to:', seekTime, 'seconds on player ready');
                  event.target.seekTo(seekTime, true);
                } catch (e) {
                  console.error('Error seeking on ready:', e);
                }
              }
              
              // Ne pas auto-play ici, laisser le useEffect gérer pour éviter les conflits
            },
            onStateChange: (event) => {
              // YouTube player state changed
              // YT.PlayerState.ENDED = 0
              // YT.PlayerState.PLAYING = 1
              // YT.PlayerState.PAUSED = 2
              if (event.data === 0) {
                // Vidéo terminée, passer à la suivante
                // Utiliser un flag pour éviter les appels multiples
                if (!isInitializing.current) {
                  isInitializing.current = true;
                  setTimeout(() => {
                    if (onNext) {
                      onNext();
                    }
                    // Réinitialiser le flag après un délai
                    setTimeout(() => {
                      isInitializing.current = false;
                    }, 1000);
                  }, 500);
                }
              } else if (event.data === 1) {
                // Vidéo en cours de lecture
                isInitializing.current = false;
              } else if (event.data === 2) {
                // Vidéo en pause
                isInitializing.current = false;
              }
            },
            onError: (event) => {
              console.error('YouTube player error:', event.data);
            }
          }
        });
      } catch (e) {
        console.error('Error creating YouTube player:', e);
      }
    };

    initYouTubePlayer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.youtubeId]);

  // Contrôler la lecture YouTube
  useEffect(() => {
    if (!currentTrack?.youtubeId) return;

    // Éviter les appels multiples pour le même état (sauf si on initialise)
    if (lastPlayState.current === isPlaying && !isInitializing.current) {
      return;
    }

    if (!youtubePlayerRef.current || !youtubePlayerReady.current) {
      // Si le player n'est pas encore prêt mais qu'on veut jouer, attendre un peu
      if (isPlaying) {
        const checkReady = setInterval(() => {
          if (youtubePlayerRef.current && youtubePlayerReady.current && !isInitializing.current) {
            try {
              console.log('Playing YouTube video (delayed):', currentTrack.youtubeId);
              youtubePlayerRef.current.playVideo();
              lastPlayState.current = true;
              clearInterval(checkReady);
            } catch (e) {
              console.error('Error playing video:', e);
            }
          }
        }, 300);
        return () => clearInterval(checkReady);
      }
      return;
    }

    // Éviter les appels pendant l'initialisation
    if (isInitializing.current) {
      return;
    }

    try {
      if (isPlaying) {
        console.log('Playing YouTube video:', currentTrack.youtubeId);
        // Si on a un temps de départ, se positionner avant de jouer
        if (currentTime > 0 && youtubePlayerRef.current) {
          try {
            const seekTime = currentTime / 1000;
            const playerTime = youtubePlayerRef.current.getCurrentTime();
            // Se positionner seulement si la différence est significative (> 1 seconde)
            if (Math.abs(playerTime - seekTime) > 1) {
              console.log('Syncing to time:', seekTime, 'seconds');
              youtubePlayerRef.current.seekTo(seekTime, true);
            }
          } catch (seekError) {
            console.error('Error seeking before play:', seekError);
          }
        }
        youtubePlayerRef.current.playVideo();
        lastPlayState.current = true;
      } else {
        console.log('Pausing YouTube video');
        youtubePlayerRef.current.pauseVideo();
        lastPlayState.current = false;
      }
    } catch (e) {
      console.error('Error controlling YouTube player:', e);
    }
  }, [isPlaying, currentTrack?.youtubeId, currentTime]);

  // Contrôler le volume YouTube
  useEffect(() => {
    if (!youtubePlayerRef.current || !youtubePlayerReady.current) return;
    youtubePlayerRef.current.setVolume(volume * 100);
  }, [volume]);

  // Synchroniser le temps de lecture avec YouTube
  useEffect(() => {
    if (!currentTrack?.youtubeId) {
      return;
    }

    let timeUpdateInterval = null;
    let checkTimeout = null;

    // Attendre que le player soit prêt
    const checkAndStartInterval = () => {
      if (!youtubePlayerRef.current || !youtubePlayerReady.current) {
        // Réessayer après un court délai
        checkTimeout = setTimeout(checkAndStartInterval, 200);
        return;
      }

      // Mettre à jour le temps toutes les 500ms depuis YouTube
      timeUpdateInterval = setInterval(() => {
        try {
          if (youtubePlayerRef.current && youtubePlayerReady.current) {
            const currentTimeSeconds = youtubePlayerRef.current.getCurrentTime();
            if (currentTimeSeconds !== null && currentTimeSeconds !== undefined && !isNaN(currentTimeSeconds) && currentTimeSeconds >= 0) {
              const currentTimeMs = Math.floor(currentTimeSeconds * 1000);
              // Appeler le callback pour mettre à jour le temps
              if (onTimeUpdate) {
                console.log('Updating time from YouTube:', currentTimeMs, 'ms');
                onTimeUpdate(currentTimeMs);
              }
            }
          }
        } catch (e) {
          // Ignorer les erreurs silencieusement
        }
      }, 500); // Mettre à jour toutes les 500ms pour une barre de progression fluide
    };

    checkAndStartInterval();

    // Nettoyer les intervalles et timeouts
    return () => {
      if (timeUpdateInterval) {
        clearInterval(timeUpdateInterval);
      }
      if (checkTimeout) {
        clearTimeout(checkTimeout);
      }
    };
  }, [currentTrack?.youtubeId, onTimeUpdate]);



  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * (currentTrack?.duration || 0);
    onSeek(newTime);
    
    // Si c'est une vidéo YouTube, mettre à jour directement
    if (currentTrack?.youtubeId && youtubePlayerRef.current && youtubePlayerReady.current) {
      try {
        youtubePlayerRef.current.seekTo(newTime / 1000, true);
      } catch (e) {
        console.error('Error seeking YouTube:', e);
      }
    }
  };

  // Précharger la musique suivante
  useEffect(() => {
    if (!nextTrack?.youtubeId || !window.YT || !window.YT.Player) {
      return;
    }

    // Créer un player invisible pour précharger la vidéo suivante
    const preloadPlayerId = 'youtube-player-next';
    let preloadDiv = document.getElementById(preloadPlayerId);
    
    if (!preloadDiv) {
      preloadDiv = document.createElement('div');
      preloadDiv.id = preloadPlayerId;
      preloadDiv.style.display = 'none';
      preloadDiv.style.width = '0';
      preloadDiv.style.height = '0';
      document.body.appendChild(preloadDiv);
    }

    try {
      if (nextTrackPlayerRef.current) {
        nextTrackPlayerRef.current.destroy();
      }

      nextTrackPlayerRef.current = new window.YT.Player(preloadPlayerId, {
        videoId: nextTrack.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          enablejsapi: 1,
          modestbranding: 1,
          rel: 0
        }
      });

      console.log('Preloading next track:', nextTrack.youtubeId);
    } catch (e) {
      console.error('Error preloading next track:', e);
    }

    return () => {
      if (nextTrackPlayerRef.current) {
        try {
          nextTrackPlayerRef.current.destroy();
        } catch (e) {
          console.error('Error destroying preload player:', e);
        }
        nextTrackPlayerRef.current = null;
      }
    };
  }, [nextTrack?.youtubeId]);

  // Nettoyer le player YouTube lors du démontage
  useEffect(() => {
    return () => {
      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch (e) {
          console.error('Error destroying YouTube player:', e);
        }
        youtubePlayerRef.current = null;
        youtubePlayerReady.current = false;
      }
      if (nextTrackPlayerRef.current) {
        try {
          nextTrackPlayerRef.current.destroy();
        } catch (e) {
          console.error('Error destroying preload player:', e);
        }
        nextTrackPlayerRef.current = null;
      }
    };
  }, []);

  if (!currentTrack) {
    return (
      <div className="player-container empty">
        <div className="player-empty">
          <p>Aucune musique en cours de lecture</p>
          <span>Ajoutez des musiques à la file d'attente pour commencer</span>
        </div>
      </div>
    );
  }

  const progress = (currentTrack?.duration && currentTrack.duration > 0 && currentTime >= 0)
    ? Math.min((currentTime / currentTrack.duration) * 100, 100)
    : 0;

  return (
    <div className="player-container">
      <audio ref={audioRef} preload="auto" />
      {currentTrack?.youtubeId && (
        <div className="youtube-player-wrapper" style={{ display: 'none' }}>
          <div id="youtube-player"></div>
        </div>
      )}
      
      <div className="player-content">
            <div className="player-track-info">
              {currentTrack.albumArt ? (
                <img 
                  src={currentTrack.albumArt} 
                  alt={currentTrack.album}
                  className="player-artwork"
                  loading="eager"
                />
              ) : (
                <div className="player-artwork-placeholder">
                  <FiMaximize2 />
                </div>
              )}
          <div className="player-track-details">
            <div className="player-track-title">{currentTrack.name}</div>
            <div className="player-track-artist">{currentTrack.artists}</div>
          </div>
        </div>

        <div className="player-controls">
          <div className="player-buttons">
            <button
              className="player-button"
              onClick={isPlaying ? onPause : onPlay}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <FiPause /> : <FiPlay />}
            </button>
            <button
              className="player-button"
              onClick={onNext}
              title="Suivant"
              disabled={!currentTrack}
            >
              <FiSkipForward />
            </button>
          </div>

          <div className="player-progress-container">
            <div className="player-time">{formatTime(currentTime)}</div>
            <div 
              className="player-progress-bar"
              onClick={handleSeek}
            >
              <div 
                className="player-progress-fill"
                style={{ width: `${progress}%` }}
              >
                <div className="player-progress-handle" />
              </div>
            </div>
            <div className="player-time">
              {currentTrack.duration ? formatTime(currentTrack.duration) : '--:--'}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Player;
